import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface BrandingSettings {
  platform_name: string;
  tagline: string;
  logo_url: string;
  primary_color: string;
  contact_email: string;
  contact_phone: string;
}

export interface FeaturesSettings {
  ai_chat: boolean;
  sales_chat: boolean;
  whatsapp_reminders: boolean;
  email_reminders: boolean;
  upi_payments: boolean;
  attendance_tracking: boolean;
  diet_plans: boolean;
  workout_plans: boolean;
  multi_gym: boolean;
}

export interface IntegrationsSettings {
  whatsapp_api_key: string;
  email_provider: string;
  payment_gateway: string;
  google_analytics_id: string;
}

export interface LandingPageSettings {
  hero_title: string;
  hero_subtitle: string;
  show_pricing: boolean;
  show_features: boolean;
  show_testimonials: boolean;
  show_contact: boolean;
}

export function useSiteSettings() {
  const [branding, setBranding] = useState<BrandingSettings | null>(null);
  const [features, setFeatures] = useState<FeaturesSettings | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationsSettings | null>(null);
  const [landingPage, setLandingPage] = useState<LandingPageSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("site_settings")
      .select("key, value");

    if (data) {
      for (const row of data) {
        const val = row.value as Record<string, unknown>;
        switch (row.key) {
          case "branding":
            setBranding(val as unknown as BrandingSettings);
            break;
          case "features":
            setFeatures(val as unknown as FeaturesSettings);
            break;
          case "integrations":
            setIntegrations(val as unknown as IntegrationsSettings);
            break;
          case "landing_page":
            setLandingPage(val as unknown as LandingPageSettings);
            break;
        }
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const updateSetting = useCallback(async (key: string, value: Record<string, unknown>) => {
    const { error } = await supabase
      .from("site_settings")
      .update({ value: value as any, updated_at: new Date().toISOString() })
      .eq("key", key);
    if (error) throw error;
    await fetchAll();
  }, [fetchAll]);

  return { branding, features, integrations, landingPage, loading, refresh: fetchAll, updateSetting };
}
