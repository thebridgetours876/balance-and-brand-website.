
-- ROLES
create type public.app_role as enum ('owner','admin','editor','viewer');
create type public.request_status as enum ('new','in_progress','closed','spam');
create type public.booking_status as enum ('pending','confirmed','declined','completed','cancelled');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  email text not null,
  role public.app_role not null,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.role_rank(_role public.app_role) returns int
language sql immutable set search_path = public as $$
  select case _role when 'owner' then 4 when 'admin' then 3 when 'editor' then 2 when 'viewer' then 1 end
$$;

-- MFA (aal2) is required for every privileged action
create or replace function public.is_aal2() returns boolean
language sql stable set search_path = public as $$
  select coalesce((auth.jwt() ->> 'aal') = 'aal2', false)
$$;

create or replace function public.current_role_raw(_user_id uuid) returns public.app_role
language sql stable security definer set search_path = public as $$
  select role from public.user_roles where user_id = _user_id
$$;

create or replace function public.has_min_role(_role public.app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_aal2() and exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and public.role_rank(role) >= public.role_rank(_role)
  )
$$;

create policy "self read own role" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_min_role('admin'));
create policy "owner updates roles" on public.user_roles for update to authenticated
  using (public.has_min_role('owner')) with check (public.has_min_role('owner'));
create policy "owner deletes roles" on public.user_roles for delete to authenticated
  using (public.has_min_role('owner') and user_id <> auth.uid());

-- keep at least one owner
create or replace function public.protect_last_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'DELETE' and old.role = 'owner') or (tg_op = 'UPDATE' and old.role = 'owner' and new.role <> 'owner') then
    if (select count(*) from public.user_roles where role = 'owner' and id <> old.id) = 0 then
      raise exception 'Cannot remove the last owner';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
create trigger trg_protect_last_owner before update or delete on public.user_roles
  for each row execute function public.protect_last_owner();

-- INVITATIONS (owner-controlled)
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role public.app_role not null check (role <> 'owner'),
  invited_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '14 days',
  accepted_at timestamptz
);
create unique index invitations_email_open on public.invitations (lower(email)) where accepted_at is null;
grant select, insert, delete on public.invitations to authenticated;
grant all on public.invitations to service_role;
alter table public.invitations enable row level security;
create policy "owner manages invitations select" on public.invitations for select to authenticated using (public.has_min_role('owner'));
create policy "owner manages invitations insert" on public.invitations for insert to authenticated with check (public.has_min_role('owner'));
create policy "owner manages invitations delete" on public.invitations for delete to authenticated using (public.has_min_role('owner'));

-- Role assignment happens ONLY after email confirmation:
-- first confirmed user becomes owner; later users only get a role via an open invitation.
create or replace function public.assign_role_on_confirm() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv record;
begin
  if new.email_confirmed_at is null then return new; end if;
  if tg_op = 'UPDATE' and old.email_confirmed_at is not null then return new; end if;
  if exists (select 1 from public.user_roles where user_id = new.id) then return new; end if;
  perform pg_advisory_xact_lock(4242);
  if not exists (select 1 from public.user_roles where role = 'owner') then
    insert into public.user_roles(user_id, email, role) values (new.id, new.email, 'owner');
    return new;
  end if;
  select * into inv from public.invitations
    where lower(email) = lower(new.email) and accepted_at is null and expires_at > now()
    order by created_at desc limit 1;
  if found then
    insert into public.user_roles(user_id, email, role) values (new.id, new.email, inv.role);
    update public.invitations set accepted_at = now() where id = inv.id;
  end if;
  return new;
end $$;
create trigger on_auth_user_confirmed after insert or update of email_confirmed_at on auth.users
  for each row execute function public.assign_role_on_confirm();

-- CONTENT
create table public.site_settings (
  key text primary key,
  value text not null default '',
  label text not null default '',
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "public read settings" on public.site_settings for select to anon, authenticated using (true);
create policy "editors write settings" on public.site_settings for update to authenticated using (public.has_min_role('editor')) with check (public.has_min_role('editor'));
create policy "editors insert settings" on public.site_settings for insert to authenticated with check (public.has_min_role('editor'));

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  title text not null check (char_length(title) between 2 and 120),
  tagline text not null default '',
  summary text not null default '',
  body text not null default '',
  includes text[] not null default '{}',
  disclaimer text not null default '',
  image_url text,
  seo_title text not null default '',
  seo_description text not null default '',
  sort_order int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "public read published services" on public.services for select to anon, authenticated using (published or public.has_min_role('viewer'));
create policy "editors update services" on public.services for update to authenticated using (public.has_min_role('editor')) with check (public.has_min_role('editor'));
create policy "editors insert services" on public.services for insert to authenticated with check (public.has_min_role('editor'));
create policy "admins delete services" on public.services for delete to authenticated using (public.has_min_role('admin'));

create table public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  description text not null default '',
  price_jmd numeric(12,2) check (price_jmd is null or price_jmd >= 0),
  price_suffix text not null default '',
  price_confirmed boolean not null default false,
  features text[] not null default '{}',
  featured boolean not null default false,
  sort_order int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
grant select on public.packages to anon, authenticated;
grant insert, update, delete on public.packages to authenticated;
grant all on public.packages to service_role;
alter table public.packages enable row level security;
create policy "public read published packages" on public.packages for select to anon, authenticated using (published or public.has_min_role('viewer'));
create policy "editors update packages" on public.packages for update to authenticated using (public.has_min_role('editor')) with check (public.has_min_role('editor'));
create policy "editors insert packages" on public.packages for insert to authenticated with check (public.has_min_role('editor'));
create policy "admins delete packages" on public.packages for delete to authenticated using (public.has_min_role('admin'));

create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  sector text not null default '',
  summary text not null default '',
  is_placeholder boolean not null default true,
  image_url text,
  sort_order int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
grant select on public.case_studies to anon, authenticated;
grant insert, update, delete on public.case_studies to authenticated;
grant all on public.case_studies to service_role;
alter table public.case_studies enable row level security;
create policy "public read published case studies" on public.case_studies for select to anon, authenticated using (published or public.has_min_role('viewer'));
create policy "editors update case studies" on public.case_studies for update to authenticated using (public.has_min_role('editor')) with check (public.has_min_role('editor'));
create policy "editors insert case studies" on public.case_studies for insert to authenticated with check (public.has_min_role('editor'));
create policy "admins delete case studies" on public.case_studies for delete to authenticated using (public.has_min_role('admin'));

-- LEADS (inserted only by the server after validation; no anon access)
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 255),
  phone text check (phone is null or char_length(phone) <= 30),
  company text check (company is null or char_length(company) <= 120),
  service text check (service is null or char_length(service) <= 120),
  message text not null check (char_length(message) between 10 and 3000),
  status public.request_status not null default 'new',
  internal_notes text not null default '',
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update, delete on public.inquiries to authenticated;
grant all on public.inquiries to service_role;
alter table public.inquiries enable row level security;
create policy "staff read inquiries" on public.inquiries for select to authenticated using (public.has_min_role('viewer'));
create policy "editors update inquiries" on public.inquiries for update to authenticated using (public.has_min_role('editor')) with check (public.has_min_role('editor'));
create policy "admins delete inquiries" on public.inquiries for delete to authenticated using (public.has_min_role('admin'));

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 255),
  phone text check (phone is null or char_length(phone) <= 30),
  service text check (service is null or char_length(service) <= 120),
  preferred_date date not null,
  preferred_time text not null check (char_length(preferred_time) <= 20),
  meeting_format text not null default 'virtual' check (meeting_format in ('virtual','in_person','phone')),
  notes text check (notes is null or char_length(notes) <= 2000),
  status public.booking_status not null default 'pending',
  internal_notes text not null default '',
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update, delete on public.bookings to authenticated;
grant all on public.bookings to service_role;
alter table public.bookings enable row level security;
create policy "staff read bookings" on public.bookings for select to authenticated using (public.has_min_role('viewer'));
create policy "editors update bookings" on public.bookings for update to authenticated using (public.has_min_role('editor')) with check (public.has_min_role('editor'));
create policy "admins delete bookings" on public.bookings for delete to authenticated using (public.has_min_role('admin'));

-- RATE LIMITING (server-only)
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 1,
  primary key (key, window_start)
);
grant all on public.rate_limits to service_role;
alter table public.rate_limits enable row level security;

create or replace function public.check_rate_limit(_key text, _max int, _window_seconds int) returns boolean
language plpgsql security definer set search_path = public as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / _window_seconds) * _window_seconds);
declare n int;
begin
  insert into public.rate_limits(key, window_start, hits) values (_key, w, 1)
  on conflict (key, window_start) do update set hits = public.rate_limits.hits + 1
  returning hits into n;
  delete from public.rate_limits where window_start < now() - interval '2 days';
  return n <= _max;
end $$;
revoke all on function public.check_rate_limit(text,int,int) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text,int,int) to service_role;

-- AUDIT LOG
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);
grant select on public.audit_log to authenticated;
grant all on public.audit_log to service_role;
alter table public.audit_log enable row level security;
create policy "admins read audit" on public.audit_log for select to authenticated using (public.has_min_role('admin'));

create or replace function public.audit_trigger() returns trigger
language plpgsql security definer set search_path = public as $$
declare rid text; changed jsonb;
begin
  if tg_op = 'DELETE' then rid := to_jsonb(old)->>coalesce(nullif(tg_argv[0],''),'id');
  else rid := to_jsonb(new)->>coalesce(nullif(tg_argv[0],''),'id'); end if;
  if tg_op = 'UPDATE' then
    select jsonb_object_agg(k, to_jsonb(new)->k) into changed
    from jsonb_object_keys(to_jsonb(new)) k
    where to_jsonb(new)->k is distinct from to_jsonb(old)->k and k not in ('updated_at','ip_hash');
  end if;
  insert into public.audit_log(actor, action, entity, entity_id, details)
  values (auth.uid(), lower(tg_op), tg_table_name, rid, case when tg_op='UPDATE' then changed else null end);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end $$;

create trigger audit_user_roles after insert or update or delete on public.user_roles for each row execute function public.audit_trigger('id');
create trigger audit_invitations after insert or update or delete on public.invitations for each row execute function public.audit_trigger('id');
create trigger audit_settings after insert or update or delete on public.site_settings for each row execute function public.audit_trigger('key');
create trigger audit_services after insert or update or delete on public.services for each row execute function public.audit_trigger('id');
create trigger audit_packages after insert or update or delete on public.packages for each row execute function public.audit_trigger('id');
create trigger audit_case_studies after insert or update or delete on public.case_studies for each row execute function public.audit_trigger('id');
create trigger audit_inquiries after insert or update or delete on public.inquiries for each row execute function public.audit_trigger('id');
create trigger audit_bookings after insert or update or delete on public.bookings for each row execute function public.audit_trigger('id');
create trigger touch_settings before update on public.site_settings for each row execute function public.touch_updated_at();
create trigger touch_services before update on public.services for each row execute function public.touch_updated_at();
create trigger touch_packages before update on public.packages for each row execute function public.touch_updated_at();
create trigger touch_cases before update on public.case_studies for each row execute function public.touch_updated_at();
create trigger touch_inquiries before update on public.inquiries for each row execute function public.touch_updated_at();
create trigger touch_bookings before update on public.bookings for each row execute function public.touch_updated_at();

-- SEED
insert into public.site_settings(key, label, value) values
('whatsapp_number','WhatsApp number (international format, digits only, e.g. 1876XXXXXXX). Leave blank to hide WhatsApp.',''),
('contact_email','Public contact email (leave blank until professional email is set up)',''),
('contact_phone','Public phone number',''),
('location','Location line','Kingston, Jamaica'),
('hero_eyebrow','Home — eyebrow','Business transformation · Jamaica'),
('hero_title','Home — headline','Beyond social media. Strategy to execution.'),
('hero_subtitle','Home — subheading','Balance and Brand helps Jamaican businesses build brands people trust and operations that hold up — from identity and public relations to structure, people, space and financial administration.'),
('about_title','About — headline','A consultancy for the whole business, not just its feed.'),
('about_body','About — body','Most businesses are told their problem is visibility. Often it is balance: a brand promise the operation cannot yet keep. We work across brand, communications, structure, people, space and financial administration so that what you say and what you deliver finally match.

We are based in Jamaica and work with owner-led businesses, growing teams and organisations preparing for their next chapter.'),
('seo_home_title','SEO — home title','Balance and Brand — Business Transformation Consultancy, Jamaica'),
('seo_home_description','SEO — home description','Jamaica-based consultancy for brand strategy, public relations, social media, business restructuring, operations, space and financial administration.');

insert into public.services(slug, title, tagline, summary, body, includes, disclaimer, seo_title, seo_description, sort_order) values
('brand-strategy-identity','Brand Strategy & Identity','Clarity before colour.','Positioning, messaging and visual identity built on what your business genuinely does best.','We begin with the business, not the logo. Through discovery sessions, competitor review and customer insight we define where you stand, who you serve and what you promise — then express it through a considered identity system.', array['Brand discovery & positioning','Messaging and tone of voice','Logo and visual identity direction','Brand guidelines'], '', 'Brand Strategy & Identity in Jamaica | Balance and Brand','Positioning, messaging and identity for Jamaican businesses.',1),
('public-relations','Public Relations','Earned attention, carefully kept.','Media relations, reputation planning and communications that build credibility over time.','We shape the story you want told and help you tell it responsibly — press materials, media outreach, launch communications and issue preparedness.', array['PR strategy and calendars','Press releases and media kits','Media outreach','Reputation & issue preparedness'], 'Media coverage is never guaranteed; outcomes depend on editorial decisions by third parties.', 'Public Relations Consultancy Jamaica | Balance and Brand','PR strategy, media relations and reputation planning in Jamaica.',2),
('social-media-advertising','Social Media Marketing & Advertising','Content with a purpose.','Platform strategy, content direction and paid campaigns tied to real business goals.','Social media works best as one part of a larger plan. We set the strategy, build content systems and manage paid campaigns with clear reporting.', array['Platform strategy','Content pillars and calendars','Paid social campaigns','Monthly performance reporting'], 'Advertising spend is billed separately and paid directly to the platforms.', 'Social Media Marketing & Advertising Jamaica | Balance and Brand','Social media strategy, content and paid advertising for Jamaican businesses.',3),
('restructuring-operations','Business Restructuring & Operations','Structure that supports growth.','Organisational design, staff policies, SOPs and workflows so the business runs well without you in every room.','We review how work actually happens, then redesign roles, reporting lines, staff policies and standard operating procedures to fit where you are going.', array['Operational and organisational review','Staff handbooks and policies','Standard operating procedures','Role design and reporting structure'], 'We provide operational guidance, not legal advice. Employment policies should be reviewed by a qualified attorney where required.', 'Business Restructuring & Staff Policies Jamaica | Balance and Brand','Restructuring, staff policies and operations consultancy in Jamaica.',4),
('space-remodelling','Space Remodelling Consultation','Rooms that reflect the brand.','Guidance on layout, flow and finishes so your physical space supports your customers and your team.','We advise on how your space should feel and function — customer journey, brand expression, layout direction and sourcing — and coordinate with your chosen professionals.', array['Space and flow assessment','Brand-led interior direction','Mood boards and finish guidance','Coordination with contractors'], 'This is a consultation service. We are not licensed architects or engineers; structural, permit and code matters must be handled by appropriately licensed professionals.', 'Space Remodelling Consultation Jamaica | Balance and Brand','Brand-led space and layout consultation in Jamaica.',5),
('financial-administration','Financial Administration','Orderly books, calmer decisions.','Bookkeeping, accounts receivable management and coordination of tax-preparation with your accountant.','We keep day-to-day financial administration in order — recording transactions, managing invoices and follow-ups, and preparing organised records for your accountant or tax professional.', array['Bookkeeping','Accounts receivable & invoicing follow-up','Monthly financial summaries','Tax-preparation coordination with your accountant'], 'We are not a licensed public accounting firm and do not provide audit, assurance or tax advice. Filings and opinions are prepared or reviewed by your licensed accountant.', 'Bookkeeping & Financial Administration Jamaica | Balance and Brand','Bookkeeping, accounts receivable and tax-preparation coordination in Jamaica.',6);

insert into public.packages(name, description, price_jmd, price_suffix, features, featured, sort_order) values
('Foundation','A focused starting point: a business and brand diagnostic with a prioritised action plan.',85000,'one-time', array['Discovery workshop','Brand & operations diagnostic','Prioritised 90-day action plan'], false, 1),
('Growth Retainer','Ongoing brand, communications and social media support for businesses ready to build momentum.',185000,'per month', array['Monthly strategy session','Content direction & social management','PR support','Monthly reporting'], true, 2),
('Transformation','A full engagement across brand, structure, people, space and financial administration.',450000,'from', array['Everything in Foundation','Restructuring & staff policies','Space consultation','Financial administration setup'], false, 3);

insert into public.case_studies(title, sector, summary, sort_order) values
('Case study coming soon','Hospitality','Placeholder — a real client story will be published here with the client''s permission.',1),
('Case study coming soon','Retail','Placeholder — a real client story will be published here with the client''s permission.',2),
('Case study coming soon','Professional services','Placeholder — a real client story will be published here with the client''s permission.',3);
