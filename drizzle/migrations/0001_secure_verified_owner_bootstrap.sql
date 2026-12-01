CREATE OR REPLACE FUNCTION public.assign_role_on_confirm() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inv public.invitations%ROWTYPE;
BEGIN
 IF new.email_confirmed_at IS NULL OR new.email IS NULL THEN RETURN new; END IF;
 PERFORM pg_advisory_xact_lock(4242);
 IF EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=new.id) THEN RETURN new; END IF;
 IF lower(btrim(new.email))='balancenbrand@gmail.com' AND NOT EXISTS(SELECT 1 FROM public.user_roles WHERE role='owner') THEN
 INSERT INTO public.user_roles(user_id,email,role) VALUES(new.id,new.email,'owner'); RETURN new;
 END IF;
 SELECT * INTO inv FROM public.invitations WHERE lower(email)=lower(new.email) AND accepted_at IS NULL AND expires_at>now() AND role<>'owner' ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
 IF FOUND THEN INSERT INTO public.user_roles(user_id,email,role) VALUES(new.id,new.email,inv.role); UPDATE public.invitations SET accepted_at=now() WHERE id=inv.id; END IF;
 RETURN new;
END $$;
CREATE OR REPLACE FUNCTION public.authorize_staff_signup() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF (lower(btrim(new.email))='balancenbrand@gmail.com' AND NOT EXISTS(SELECT 1 FROM public.user_roles WHERE role='owner')) OR EXISTS(SELECT 1 FROM public.invitations WHERE lower(email)=lower(new.email) AND accepted_at IS NULL AND expires_at>now() AND role<>'owner') THEN RETURN new; END IF;
 RAISE EXCEPTION 'Staff registration is invitation only';
END $$;
CREATE OR REPLACE FUNCTION public.has_min_role(_role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT public.is_aal2() AND EXISTS(SELECT 1 FROM public.user_roles r JOIN auth.users u ON u.id=r.user_id WHERE r.user_id=auth.uid() AND u.email_confirmed_at IS NOT NULL AND lower(u.email)=lower(r.email) AND public.role_rank(r.role)>=public.role_rank(_role))
$$;
REVOKE ALL ON FUNCTION public.current_role_raw(uuid) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.assign_role_on_confirm() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.authorize_staff_signup() FROM PUBLIC,anon,authenticated;