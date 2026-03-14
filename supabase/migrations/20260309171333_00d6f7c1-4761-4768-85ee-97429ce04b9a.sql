
-- Trigger to prevent unauthorized role/gym_id changes on profiles
CREATE OR REPLACE FUNCTION public.guard_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Block role changes by non-super_admins
  IF OLD.role IS DISTINCT FROM NEW.role AND NOT is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized role change';
  END IF;
  -- Block gym_id changes by non-super_admins
  IF OLD.gym_id IS DISTINCT FROM NEW.gym_id AND NOT is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized gym_id change';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER profile_role_guard
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_role();
