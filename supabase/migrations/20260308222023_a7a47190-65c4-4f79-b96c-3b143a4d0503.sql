-- Fix profiles RLS: p.id should be p.user_id for auth.uid() checks

DROP POLICY IF EXISTS "allow_super_admin_profiles" ON public.profiles;
DROP POLICY IF EXISTS "allow_member_read_own_profile" ON public.profiles;

CREATE POLICY "allow_super_admin_profiles" ON public.profiles
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'super_admin'
));

CREATE POLICY "allow_member_read_own_profile" ON public.profiles
FOR SELECT TO authenticated
USING (user_id = auth.uid());

-- Fix gyms
DROP POLICY IF EXISTS "allow_owner_own_gym" ON public.gyms;
DROP POLICY IF EXISTS "allow_super_admin_gyms" ON public.gyms;

CREATE POLICY "allow_owner_own_gym" ON public.gyms
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'gym_owner' AND p.gym_id = gyms.id
));

CREATE POLICY "allow_super_admin_gyms" ON public.gyms
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'super_admin'
));

-- Fix members
DROP POLICY IF EXISTS "allow_owner_own_members" ON public.members;
DROP POLICY IF EXISTS "allow_staff_read_members" ON public.members;
DROP POLICY IF EXISTS "allow_super_admin_members" ON public.members;

CREATE POLICY "allow_owner_own_members" ON public.members
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'gym_owner' AND p.gym_id = members.gym_id
));

CREATE POLICY "allow_staff_read_members" ON public.members
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'staff' AND p.gym_id = members.gym_id
));

CREATE POLICY "allow_super_admin_members" ON public.members
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'super_admin'
));

-- Fix payments
DROP POLICY IF EXISTS "allow_owner_own_payments" ON public.payments;
DROP POLICY IF EXISTS "allow_super_admin_payments" ON public.payments;

CREATE POLICY "allow_owner_own_payments" ON public.payments
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'gym_owner' AND p.gym_id = payments.gym_id
));

CREATE POLICY "allow_super_admin_payments" ON public.payments
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'super_admin'
));

-- Fix attendance
DROP POLICY IF EXISTS "allow_owner_own_attendance" ON public.attendance;
DROP POLICY IF EXISTS "allow_super_admin_attendance" ON public.attendance;

CREATE POLICY "allow_owner_own_attendance" ON public.attendance
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'gym_owner' AND p.gym_id = attendance.gym_id
));

CREATE POLICY "allow_super_admin_attendance" ON public.attendance
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'super_admin'
));

-- Fix staff
DROP POLICY IF EXISTS "allow_owner_own_staff" ON public.staff;
DROP POLICY IF EXISTS "allow_super_admin_staff" ON public.staff;

CREATE POLICY "allow_owner_own_staff" ON public.staff
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'gym_owner' AND p.gym_id = staff.gym_id
));

CREATE POLICY "allow_super_admin_staff" ON public.staff
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM profiles p
  WHERE p.user_id = auth.uid() AND p.role = 'super_admin'
));