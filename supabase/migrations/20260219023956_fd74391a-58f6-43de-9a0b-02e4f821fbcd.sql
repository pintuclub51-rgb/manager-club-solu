
-- Admin policies on user_roles for CRUD management
CREATE POLICY "Admins can insert roles"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update roles"
ON public.user_roles FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete roles"
ON public.user_roles FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Password reset tokens: only service_role (edge functions) can access
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages tokens"
ON public.password_reset_tokens FOR ALL
USING (auth.role() = 'service_role');

-- Auto-assign default role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user'::app_role);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_role
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user_role();

-- Add CHECK constraints on leads for server-side validation
ALTER TABLE public.leads
ADD CONSTRAINT leads_name_length CHECK (char_length(name) BETWEEN 1 AND 100),
ADD CONSTRAINT leads_email_length CHECK (email IS NULL OR char_length(email) <= 255),
ADD CONSTRAINT leads_phone_length CHECK (phone IS NULL OR char_length(phone) <= 20),
ADD CONSTRAINT leads_gym_name_length CHECK (gym_name IS NULL OR char_length(gym_name) <= 100),
ADD CONSTRAINT leads_message_length CHECK (message IS NULL OR char_length(message) <= 1000);
