
-- Site settings table for super admin configuration
CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Only super_admin can read/write
CREATE POLICY "super_admin_read_settings" ON public.site_settings
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role = 'super_admin'));

CREATE POLICY "super_admin_write_settings" ON public.site_settings
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role = 'super_admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role = 'super_admin'));

-- Public read policy for landing page settings (so visitors can see logo, colors etc)
CREATE POLICY "public_read_landing_settings" ON public.site_settings
  FOR SELECT TO anon
  USING (key IN ('branding', 'landing_page', 'features'));

CREATE POLICY "authenticated_read_landing_settings" ON public.site_settings
  FOR SELECT TO authenticated
  USING (key IN ('branding', 'landing_page', 'features'));

-- Insert default settings
INSERT INTO public.site_settings (key, value) VALUES
  ('branding', '{"platform_name": "SoluGrow", "tagline": "Smart Gym Management", "logo_url": "", "primary_color": "#6366f1", "contact_email": "solugrow@gmail.com", "contact_phone": ""}'::jsonb),
  ('features', '{"ai_chat": true, "sales_chat": true, "whatsapp_reminders": false, "email_reminders": false, "upi_payments": true, "attendance_tracking": true, "diet_plans": true, "workout_plans": true, "multi_gym": true}'::jsonb),
  ('integrations', '{"whatsapp_api_key": "", "email_provider": "", "payment_gateway": "", "google_analytics_id": ""}'::jsonb),
  ('landing_page', '{"hero_title": "Smart Gym Management, Simplified.", "hero_subtitle": "AI-powered platform to manage members, staff, payments & growth — all in one place.", "show_pricing": true, "show_features": true, "show_testimonials": true, "show_contact": true}'::jsonb);

-- Storage bucket for logo and branding assets
INSERT INTO storage.buckets (id, name, public) VALUES ('branding', 'branding', true);

-- Allow super_admin to upload to branding bucket
CREATE POLICY "super_admin_upload_branding" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'branding' AND
    EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role = 'super_admin')
  );

CREATE POLICY "super_admin_update_branding" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'branding' AND
    EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role = 'super_admin')
  );

CREATE POLICY "super_admin_delete_branding" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'branding' AND
    EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role = 'super_admin')
  );

-- Public read for branding assets
CREATE POLICY "public_read_branding" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'branding');
