
-- Add gym_owner and staff to the app_role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'gym_owner';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'staff';
