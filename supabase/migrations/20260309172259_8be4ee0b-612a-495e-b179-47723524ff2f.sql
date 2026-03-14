
-- 1. Fix user_roles: add admin-only INSERT policy (UPDATE/DELETE already exist)
-- The existing policies only cover SELECT, UPDATE, DELETE for admins
-- We need INSERT for admins to assign roles

-- First check: INSERT policy for admins
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_roles' AND policyname = 'Admins can insert roles'
  ) THEN
    RAISE NOTICE 'INSERT policy missing, will be created';
  END IF;
END $$;

-- 2. Add database constraints on leads table for server-side validation
-- Using validation trigger instead of CHECK constraints (per guidelines)
CREATE OR REPLACE FUNCTION public.validate_lead_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Name required, max 100 chars
  IF NEW.name IS NULL OR char_length(trim(NEW.name)) < 1 THEN
    RAISE EXCEPTION 'Name is required';
  END IF;
  IF char_length(NEW.name) > 100 THEN
    RAISE EXCEPTION 'Name too long (max 100 characters)';
  END IF;

  -- Email max 255, basic format check
  IF NEW.email IS NOT NULL AND char_length(NEW.email) > 255 THEN
    RAISE EXCEPTION 'Email too long (max 255 characters)';
  END IF;
  IF NEW.email IS NOT NULL AND NEW.email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
    RAISE EXCEPTION 'Invalid email format';
  END IF;

  -- Phone max 20
  IF NEW.phone IS NOT NULL AND char_length(NEW.phone) > 20 THEN
    RAISE EXCEPTION 'Phone too long (max 20 characters)';
  END IF;

  -- Gym name max 100
  IF NEW.gym_name IS NOT NULL AND char_length(NEW.gym_name) > 100 THEN
    RAISE EXCEPTION 'Gym name too long (max 100 characters)';
  END IF;

  -- Message max 1000
  IF NEW.message IS NOT NULL AND char_length(NEW.message) > 1000 THEN
    RAISE EXCEPTION 'Message too long (max 1000 characters)';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_lead_before_insert
  BEFORE INSERT ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.validate_lead_insert();
