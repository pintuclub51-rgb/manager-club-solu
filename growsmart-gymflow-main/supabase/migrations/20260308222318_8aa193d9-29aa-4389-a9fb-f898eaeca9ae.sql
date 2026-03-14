-- Fix infinite recursion: profiles policies must NOT query profiles table
-- Use user_roles + has_role function, or direct user_id check

-- Drop ALL problematic profiles policies
DROP POLICY IF EXISTS "allow_super_admin_profiles" ON public.profiles;
DROP POLICY IF EXISTS "No access by default" ON public.profiles;
DROP POLICY IF EXISTS "deny_all_profiles" ON public.profiles;
DROP POLICY IF EXISTS "allow_member_read_own_profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Create a security definer function to check super_admin from profiles without RLS
CREATE OR REPLACE FUNCTION public.is_super_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = _user_id AND role = 'super_admin'
  )
$$;

-- Recreate clean policies
CREATE POLICY "users_read_own_profile" ON public.profiles
FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "users_update_own_profile" ON public.profiles
FOR UPDATE TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "super_admin_all_profiles" ON public.profiles
FOR ALL TO authenticated
USING (public.is_super_admin(auth.uid()));

-- Also fix other tables to use is_super_admin instead of subquery on profiles
DROP POLICY IF EXISTS "allow_super_admin_gyms" ON public.gyms;
CREATE POLICY "allow_super_admin_gyms" ON public.gyms
FOR ALL TO authenticated
USING (public.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "allow_super_admin_members" ON public.members;
CREATE POLICY "allow_super_admin_members" ON public.members
FOR ALL TO authenticated
USING (public.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "allow_super_admin_payments" ON public.payments;
CREATE POLICY "allow_super_admin_payments" ON public.payments
FOR ALL TO authenticated
USING (public.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "allow_super_admin_attendance" ON public.attendance;
CREATE POLICY "allow_super_admin_attendance" ON public.attendance
FOR ALL TO authenticated
USING (public.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "allow_super_admin_staff" ON public.staff;
CREATE POLICY "allow_super_admin_staff" ON public.staff
FOR ALL TO authenticated
USING (public.is_super_admin(auth.uid()));

-- Fix gym_owner policies too (they also query profiles)
DROP POLICY IF EXISTS "allow_owner_own_gym" ON public.gyms;
DROP POLICY IF EXISTS "allow_owner_own_members" ON public.members;
DROP POLICY IF EXISTS "allow_owner_own_payments" ON public.payments;
DROP POLICY IF EXISTS "allow_owner_own_attendance" ON public.attendance;
DROP POLICY IF EXISTS "allow_owner_own_staff" ON public.staff;
DROP POLICY IF EXISTS "allow_staff_read_members" ON public.members;

-- Create security definer for gym_owner check
CREATE OR REPLACE FUNCTION public.get_user_gym_id(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT gym_id FROM public.profiles WHERE user_id = _user_id LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.get_user_role(_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE user_id = _user_id LIMIT 1
$$;

-- Gyms: owner sees own gym
CREATE POLICY "owner_own_gym" ON public.gyms
FOR ALL TO authenticated
USING (public.get_user_role(auth.uid()) = 'gym_owner' AND public.get_user_gym_id(auth.uid()) = id);

-- Members: owner sees own gym members
CREATE POLICY "owner_own_members" ON public.members
FOR ALL TO authenticated
USING (public.get_user_role(auth.uid()) = 'gym_owner' AND public.get_user_gym_id(auth.uid()) = gym_id);

-- Staff read members
CREATE POLICY "staff_read_members" ON public.members
FOR SELECT TO authenticated
USING (public.get_user_role(auth.uid()) = 'staff' AND public.get_user_gym_id(auth.uid()) = gym_id);

-- Payments
CREATE POLICY "owner_own_payments" ON public.payments
FOR ALL TO authenticated
USING (public.get_user_role(auth.uid()) = 'gym_owner' AND public.get_user_gym_id(auth.uid()) = gym_id);

-- Attendance
CREATE POLICY "owner_own_attendance" ON public.attendance
FOR ALL TO authenticated
USING (public.get_user_role(auth.uid()) = 'gym_owner' AND public.get_user_gym_id(auth.uid()) = gym_id);

-- Staff
CREATE POLICY "owner_own_staff" ON public.staff
FOR ALL TO authenticated
USING (public.get_user_role(auth.uid()) = 'gym_owner' AND public.get_user_gym_id(auth.uid()) = gym_id);