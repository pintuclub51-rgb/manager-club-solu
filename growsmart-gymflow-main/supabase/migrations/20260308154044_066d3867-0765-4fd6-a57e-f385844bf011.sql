
-- Trigger function to auto-assign super_admin role to solugrow@gmail.com
CREATE OR REPLACE FUNCTION public.assign_super_admin_on_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.email = 'solugrow@gmail.com' THEN
    -- Update user_roles to super_admin (the default 'user' role was already inserted by handle_new_user_role trigger)
    UPDATE public.user_roles SET role = 'admin'::app_role WHERE user_id = NEW.id;
    -- Update profile role
    UPDATE public.profiles SET role = 'super_admin' WHERE user_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$function$;

-- Create trigger that fires AFTER the other triggers (handle_new_user, handle_new_user_role)
CREATE TRIGGER on_auth_user_created_assign_admin
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_super_admin_on_signup();
