ALTER TABLE public.inquiries ADD COLUMN IF NOT EXISTS submission_id uuid, ADD COLUMN IF NOT EXISTS consent_at timestamptz;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS submission_id uuid, ADD COLUMN IF NOT EXISTS consent_at timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS inquiries_submission_unique ON public.inquiries(submission_id);
CREATE UNIQUE INDEX IF NOT EXISTS bookings_submission_unique ON public.bookings(submission_id);
CREATE TABLE IF NOT EXISTS public.notification_outbox (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),entity text NOT NULL,entity_id uuid NOT NULL,recipient text NOT NULL DEFAULT 'Balancenbrand@gmail.com',status text NOT NULL DEFAULT 'not_configured',created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(entity,entity_id));
GRANT SELECT ON public.notification_outbox TO authenticated;
GRANT ALL ON public.notification_outbox TO service_role;
ALTER TABLE public.notification_outbox ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='notification_outbox' AND policyname='staff read notification status') THEN CREATE POLICY "staff read notification status" ON public.notification_outbox FOR SELECT TO authenticated USING(public.has_min_role('viewer')); END IF; END $$;
REVOKE INSERT,UPDATE ON public.user_roles FROM authenticated;
GRANT UPDATE(role) ON public.user_roles TO authenticated;
CREATE OR REPLACE FUNCTION public.protect_last_owner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 PERFORM pg_advisory_xact_lock(4242);
 IF (tg_op='DELETE' AND old.role='owner') OR (tg_op='UPDATE' AND old.role='owner' AND new.role<>'owner') THEN IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE role='owner' AND id<>old.id) THEN RAISE EXCEPTION 'Cannot remove the last owner'; END IF; END IF;
 IF tg_op='DELETE' THEN RETURN old; END IF; RETURN new;
END $$;
CREATE OR REPLACE FUNCTION public.accept_staff_invitation() RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE em text; inv public.invitations%ROWTYPE; BEGIN
 SELECT email INTO em FROM auth.users WHERE id=auth.uid() AND email_confirmed_at IS NOT NULL;
 IF em IS NULL THEN RAISE EXCEPTION 'Verified sign-in required'; END IF;
 PERFORM pg_advisory_xact_lock(4242);
 IF EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=auth.uid()) THEN RETURN true; END IF;
 SELECT * INTO inv FROM public.invitations WHERE lower(email)=lower(em) AND accepted_at IS NULL AND expires_at>now() AND role<>'owner' LIMIT 1 FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 INSERT INTO public.user_roles(user_id,email,role) VALUES(auth.uid(),em,inv.role);
 UPDATE public.invitations SET accepted_at=now() WHERE id=inv.id; RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.accept_staff_invitation() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.accept_staff_invitation() TO authenticated;
CREATE OR REPLACE FUNCTION public.check_rate_limit(_key text,_max int,_window_seconds int) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE w timestamptz; n int; BEGIN
 IF _key IS NULL OR length(_key) NOT BETWEEN 1 AND 200 OR _max NOT BETWEEN 1 AND 10000 OR _window_seconds NOT BETWEEN 1 AND 86400 THEN RAISE EXCEPTION 'Invalid rate limit'; END IF;
 w:=to_timestamp(floor(extract(epoch FROM now())/_window_seconds)*_window_seconds);
 INSERT INTO public.rate_limits(key,window_start,hits) VALUES(_key,w,1) ON CONFLICT(key,window_start) DO UPDATE SET hits=public.rate_limits.hits+1 RETURNING hits INTO n;
 RETURN n<=_max;
END $$;
REVOKE ALL ON FUNCTION public.check_rate_limit(text,int,int) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(text,int,int) TO service_role;
CREATE OR REPLACE FUNCTION public.submit_public_lead(_kind text,_payload jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE
 n text:=btrim(_payload->>'name'); e text:=lower(btrim(_payload->>'email')); ph text:=nullif(btrim(_payload->>'phone'),''); co text:=nullif(btrim(_payload->>'company'),''); sv text:=nullif(btrim(_payload->>'service'),''); msg text:=btrim(_payload->>'message'); nt text:=nullif(btrim(_payload->>'notes'),''); dt date; tm text:=_payload->>'preferredTime'; fm text:=_payload->>'meetingFormat'; sid uuid; rid uuid; today date:=(now() AT TIME ZONE 'America/Jamaica')::date; start_ms numeric; now_ms numeric:=extract(epoch FROM now())*1000; allowed text[]; k text;
BEGIN
 IF _kind IS NULL OR _kind NOT IN ('inquiry','booking') OR jsonb_typeof(_payload) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Invalid request'; END IF;
 allowed:=ARRAY['name','email','phone','service','consent','website','startedAt','submissionId'] || CASE WHEN _kind='inquiry' THEN ARRAY['company','message'] ELSE ARRAY['preferredDate','preferredTime','meetingFormat','notes'] END;
 FOR k IN SELECT jsonb_object_keys(_payload) LOOP IF NOT k=ANY(allowed) THEN RAISE EXCEPTION 'Unexpected field'; END IF; IF k NOT IN ('consent','startedAt') AND jsonb_typeof(_payload->k) NOT IN ('string','null') THEN RAISE EXCEPTION 'Invalid field type'; END IF; END LOOP;
 IF _payload->'consent' IS DISTINCT FROM 'true'::jsonb OR coalesce(_payload->>'website','')<>'' THEN RAISE EXCEPTION 'Consent required or invalid request'; END IF;
 BEGIN sid:=(_payload->>'submissionId')::uuid; start_ms:=(_payload->>'startedAt')::numeric; EXCEPTION WHEN OTHERS THEN RAISE EXCEPTION 'Invalid request identifier'; END;
 IF sid IS NULL OR start_ms IS NULL OR start_ms>now_ms-3000 OR start_ms<now_ms-86400000 THEN RAISE EXCEPTION 'Please refresh the form and take a moment to complete it'; END IF;
 IF n IS NULL OR char_length(n) NOT BETWEEN 2 AND 100 OR e IS NULL OR char_length(e)>255 OR e !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR char_length(ph)>30 OR coalesce(ph,'') !~ '^[0-9+().[:space:]-]*$' OR char_length(co)>120 OR char_length(sv)>120 THEN RAISE EXCEPTION 'Invalid contact details'; END IF;
 IF _kind='inquiry' THEN IF msg IS NULL OR char_length(msg) NOT BETWEEN 10 AND 3000 THEN RAISE EXCEPTION 'Message must be 10 to 3000 characters'; END IF;
 ELSE
 IF coalesce(_payload->>'preferredDate','') !~ '^\d{4}-\d{2}-\d{2}$' THEN RAISE EXCEPTION 'Invalid date'; END IF;
 BEGIN dt:=(_payload->>'preferredDate')::date; EXCEPTION WHEN OTHERS THEN RAISE EXCEPTION 'Invalid date'; END;
 IF dt IS NULL OR to_char(dt,'YYYY-MM-DD')<>_payload->>'preferredDate' OR dt<today+1 OR dt>today+120 OR extract(isodow FROM dt)>5 OR tm IS NULL OR tm NOT IN ('09:00','10:00','11:00','13:00','14:00','15:00','16:00') OR fm IS NULL OR fm NOT IN ('virtual','in_person','phone') OR char_length(nt)>2000 THEN RAISE EXCEPTION 'Choose an available weekday and time in Jamaica'; END IF;
 END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(sid::text,0));
 IF _kind='inquiry' THEN SELECT id INTO rid FROM public.inquiries WHERE submission_id=sid AND email=e; ELSE SELECT id INTO rid FROM public.bookings WHERE submission_id=sid AND email=e; END IF;
 IF rid IS NOT NULL THEN RETURN jsonb_build_object('ok',true); END IF;
 IF NOT public.check_rate_limit('lead:global',100,3600) OR NOT public.check_rate_limit('lead:email:h:'||md5(e),5,3600) OR NOT public.check_rate_limit('lead:email:d:'||md5(e),15,86400) THEN RETURN jsonb_build_object('ok',false,'error','Too many requests. Please try again later or contact us directly.'); END IF;
 IF _kind='inquiry' THEN INSERT INTO public.inquiries(name,email,phone,company,service,message,submission_id,consent_at) VALUES(n,e,ph,co,sv,msg,sid,now()) RETURNING id INTO rid;
 ELSE INSERT INTO public.bookings(name,email,phone,service,preferred_date,preferred_time,meeting_format,notes,submission_id,consent_at) VALUES(n,e,ph,sv,dt,tm,fm,nt,sid,now()) RETURNING id INTO rid; END IF;
 INSERT INTO public.notification_outbox(entity,entity_id) VALUES(_kind,rid);
 RETURN jsonb_build_object('ok',true);
END $$;
REVOKE ALL ON FUNCTION public.submit_public_lead(text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_public_lead(text,jsonb) TO anon,authenticated;
CREATE OR REPLACE FUNCTION public.validate_staff_content() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF tg_table_name='site_settings' THEN IF length(new.value)>5000 THEN RAISE EXCEPTION 'Setting is too long'; END IF; IF new.key='whatsapp_number' AND new.value<>'' AND new.value !~ '^[0-9]{10,15}$' THEN RAISE EXCEPTION 'Invalid WhatsApp number'; END IF; IF new.key='contact_email' AND new.value<>'' AND new.value !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN RAISE EXCEPTION 'Invalid email'; END IF;
 ELSIF tg_table_name='packages' THEN IF length(new.description)>3000 OR cardinality(new.features)>30 OR EXISTS(SELECT 1 FROM unnest(new.features) f WHERE length(f)>300) OR new.price_jmd<0 OR new.price_jmd>9999999999 THEN RAISE EXCEPTION 'Invalid package'; END IF;
 ELSIF tg_table_name='services' THEN IF length(new.body)>10000 OR length(new.summary)>3000 OR length(new.tagline)>300 OR cardinality(new.includes)>30 OR EXISTS(SELECT 1 FROM unnest(new.includes) f WHERE length(f)>300) THEN RAISE EXCEPTION 'Invalid service'; END IF;
 ELSIF tg_table_name IN ('inquiries','bookings') THEN IF length(new.internal_notes)>5000 THEN RAISE EXCEPTION 'Notes are too long'; END IF;
 ELSIF tg_table_name='invitations' THEN new.email:=lower(btrim(new.email)); IF new.email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR length(new.email)>255 OR new.role='owner' OR new.invited_by IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Invalid invitation'; END IF;
 END IF; RETURN new;
END $$;
CREATE TRIGGER validate_settings BEFORE INSERT OR UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.validate_staff_content();
CREATE TRIGGER validate_packages BEFORE INSERT OR UPDATE ON public.packages FOR EACH ROW EXECUTE FUNCTION public.validate_staff_content();
CREATE TRIGGER validate_services BEFORE INSERT OR UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.validate_staff_content();
CREATE TRIGGER validate_inquiry_notes BEFORE UPDATE ON public.inquiries FOR EACH ROW EXECUTE FUNCTION public.validate_staff_content();
CREATE TRIGGER validate_booking_notes BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.validate_staff_content();
CREATE TRIGGER validate_invitation BEFORE INSERT ON public.invitations FOR EACH ROW EXECUTE FUNCTION public.validate_staff_content();