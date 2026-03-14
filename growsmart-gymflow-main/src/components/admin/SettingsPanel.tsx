import { useState, useEffect } from "react";
import { Loader2, Upload, Save, Palette, ToggleLeft, ToggleRight, Plug, Layout, Image, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings, type BrandingSettings, type FeaturesSettings, type IntegrationsSettings, type LandingPageSettings } from "@/hooks/useSiteSettings";
import { toast } from "sonner";

type SettingsTab = "branding" | "features" | "integrations" | "landing";

const TABS: { id: SettingsTab; label: string; icon: typeof Palette }[] = [
  { id: "branding", label: "Branding", icon: Palette },
  { id: "features", label: "Features", icon: ToggleRight },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "landing", label: "Landing Page", icon: Layout },
];

export default function SettingsPanel() {
  const { branding, features, integrations, landingPage, loading, updateSetting, refresh } = useSiteSettings();
  const [activeTab, setActiveTab] = useState<SettingsTab>("branding");

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="animate-spin text-primary" size={28} />
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-6 font-display text-xl font-bold">Platform Settings</h2>

      {/* Tab bar */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === t.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <t.icon size={16} />
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "branding" && branding && (
        <BrandingTab data={branding} onSave={(v) => updateSetting("branding", v as unknown as Record<string, unknown>)} />
      )}
      {activeTab === "features" && features && (
        <FeaturesTab data={features} onSave={(v) => updateSetting("features", v as unknown as Record<string, unknown>)} />
      )}
      {activeTab === "integrations" && integrations && (
        <IntegrationsTab data={integrations} onSave={(v) => updateSetting("integrations", v as unknown as Record<string, unknown>)} />
      )}
      {activeTab === "landing" && landingPage && (
        <LandingTab data={landingPage} onSave={(v) => updateSetting("landing_page", v as unknown as Record<string, unknown>)} />
      )}
    </div>
  );
}

// ─── Branding Tab ──────────────────────────────
function BrandingTab({ data, onSave }: { data: BrandingSettings; onSave: (v: BrandingSettings) => Promise<void> }) {
  const [form, setForm] = useState(data);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo must be under 2MB");
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `logo-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("branding").upload(path, file, { upsert: true });
      if (error) throw error;

      const { data: urlData } = supabase.storage.from("branding").getPublicUrl(path);
      setForm({ ...form, logo_url: urlData.publicUrl });
      toast.success("Logo uploaded!");
    } catch (err) {
      toast.error("Upload failed");
    }
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(form);
      toast.success("Branding saved!");
    } catch {
      toast.error("Save failed");
    }
    setSaving(false);
  };

  return (
    <div className="glass rounded-xl p-6 space-y-6">
      {/* Logo */}
      <div>
        <label className="text-sm font-medium text-foreground block mb-2">Platform Logo</label>
        <div className="flex items-center gap-4">
          {form.logo_url ? (
            <div className="relative">
              <img src={form.logo_url} alt="Logo" className="h-16 w-16 rounded-lg object-contain border border-border bg-background p-1" />
              <button onClick={() => setForm({ ...form, logo_url: "" })} className="absolute -top-2 -right-2 rounded-full bg-destructive p-0.5 text-destructive-foreground">
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="h-16 w-16 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
              <Image size={24} className="text-muted-foreground" />
            </div>
          )}
          <label className="cursor-pointer flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {uploading ? "Uploading…" : "Upload Logo"}
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>
      </div>

      {/* Fields */}
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldInput label="Platform Name" value={form.platform_name} onChange={(v) => setForm({ ...form, platform_name: v })} />
        <FieldInput label="Tagline" value={form.tagline} onChange={(v) => setForm({ ...form, tagline: v })} />
        <FieldInput label="Primary Color" value={form.primary_color} onChange={(v) => setForm({ ...form, primary_color: v })} type="color" />
        <FieldInput label="Contact Email" value={form.contact_email} onChange={(v) => setForm({ ...form, contact_email: v })} />
        <FieldInput label="Contact Phone" value={form.contact_phone} onChange={(v) => setForm({ ...form, contact_phone: v })} />
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {saving ? "Saving…" : "Save Branding"}
      </button>
    </div>
  );
}

// ─── Features Tab ──────────────────────────────
const FEATURE_LABELS: Record<string, { label: string; description: string }> = {
  ai_chat: { label: "AI Chat (Gym Assistant)", description: "Gym owners get AI-powered gym management assistant" },
  sales_chat: { label: "Sales Chat Widget", description: "Landing page chat widget for lead generation" },
  whatsapp_reminders: { label: "WhatsApp Reminders", description: "Send automated reminders via WhatsApp" },
  email_reminders: { label: "Email Reminders", description: "Send automated email notifications" },
  upi_payments: { label: "UPI Payments", description: "Accept payments via UPI QR codes" },
  attendance_tracking: { label: "Attendance Tracking", description: "Track member check-ins and attendance" },
  diet_plans: { label: "Diet Plans", description: "Create and assign diet plans to members" },
  workout_plans: { label: "Workout Plans", description: "Create and assign workout routines" },
  multi_gym: { label: "Multi-Gym Support", description: "Allow multiple gyms under one platform" },
};

function FeaturesTab({ data, onSave }: { data: FeaturesSettings; onSave: (v: FeaturesSettings) => Promise<void> }) {
  const [form, setForm] = useState(data);
  const [saving, setSaving] = useState(false);

  const toggleFeature = (key: string) => {
    setForm({ ...form, [key]: !form[key as keyof FeaturesSettings] });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(form);
      toast.success("Features updated!");
    } catch {
      toast.error("Save failed");
    }
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-xl divide-y divide-border">
        {Object.entries(FEATURE_LABELS).map(([key, { label, description }]) => {
          const enabled = form[key as keyof FeaturesSettings];
          return (
            <div key={key} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
              <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
              </div>
              <button onClick={() => toggleFeature(key)} className="flex-shrink-0">
                {enabled ? (
                  <ToggleRight size={28} className="text-primary" />
                ) : (
                  <ToggleLeft size={28} className="text-muted-foreground" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {saving ? "Saving…" : "Save Features"}
      </button>
    </div>
  );
}

// ─── Integrations Tab ──────────────────────────
const INTEGRATION_INFO: Record<string, { label: string; description: string; placeholder: string }> = {
  whatsapp_api_key: { label: "WhatsApp Business API", description: "Connect WhatsApp for automated member reminders", placeholder: "Enter API key" },
  email_provider: { label: "Email Service (Resend/SendGrid)", description: "Configure email provider for notifications", placeholder: "Provider name or API key" },
  payment_gateway: { label: "Payment Gateway", description: "Connect Razorpay, Stripe or other payment gateways", placeholder: "Gateway API key" },
  google_analytics_id: { label: "Google Analytics", description: "Track website visitors and conversions", placeholder: "G-XXXXXXXXXX" },
};

function IntegrationsTab({ data, onSave }: { data: IntegrationsSettings; onSave: (v: IntegrationsSettings) => Promise<void> }) {
  // Store original values to know which fields were already set
  const [originalData] = useState(data);
  const [form, setForm] = useState<IntegrationsSettings>(() => ({
    whatsapp_api_key: "",
    email_provider: "",
    payment_gateway: "",
    google_analytics_id: "",
  }));
  const [saving, setSaving] = useState(false);

  // Track which fields user has edited (write-only pattern)
  const [edited, setEdited] = useState<Record<string, boolean>>({});

  const isFieldSet = (key: string) => {
    return !!(originalData[key as keyof IntegrationsSettings]);
  };

  const handleFieldChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
    setEdited({ ...edited, [key]: true });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Only send edited fields, keep original values for untouched fields
      const merged: Record<string, string> = {};
      for (const key of Object.keys(INTEGRATION_INFO)) {
        if (edited[key] && form[key as keyof IntegrationsSettings]) {
          merged[key] = form[key as keyof IntegrationsSettings];
        } else {
          merged[key] = originalData[key as keyof IntegrationsSettings] || "";
        }
      }
      await onSave(merged as unknown as IntegrationsSettings);
      toast.success("Integrations saved!");
    } catch {
      toast.error("Save failed");
    }
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-xl divide-y divide-border">
        {Object.entries(INTEGRATION_INFO).map(([key, { label, description, placeholder }]) => {
          const alreadySet = isFieldSet(key);
          const userEdited = edited[key];
          return (
            <div key={key} className="p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Plug size={16} className="text-primary" />
                <p className="text-sm font-medium text-foreground">{label}</p>
                {alreadySet && !userEdited && (
                  <span className="ml-auto text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    ✓ Configured
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{description}</p>
              <input
                type="password"
                value={userEdited ? form[key as keyof IntegrationsSettings] : ""}
                onChange={(e) => handleFieldChange(key, e.target.value)}
                placeholder={alreadySet && !userEdited ? "••••••••  (already set — enter new value to update)" : placeholder}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          );
        })}
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {saving ? "Saving…" : "Save Integrations"}
      </button>
    </div>
  );
}

// ─── Landing Page Tab ──────────────────────────
function LandingTab({ data, onSave }: { data: LandingPageSettings; onSave: (v: LandingPageSettings) => Promise<void> }) {
  const [form, setForm] = useState(data);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(form);
      toast.success("Landing page settings saved!");
    } catch {
      toast.error("Save failed");
    }
    setSaving(false);
  };

  const sectionToggles: { key: keyof LandingPageSettings; label: string }[] = [
    { key: "show_pricing", label: "Show Pricing Section" },
    { key: "show_features", label: "Show Features Section" },
    { key: "show_testimonials", label: "Show Trust/Testimonials Section" },
    { key: "show_contact", label: "Show Contact Form" },
  ];

  return (
    <div className="space-y-4">
      <div className="glass rounded-xl p-6 space-y-6">
        {/* Hero Text */}
        <div className="space-y-4">
          <h3 className="font-display text-base font-semibold">Hero Section</h3>
          <FieldInput label="Hero Title" value={form.hero_title} onChange={(v) => setForm({ ...form, hero_title: v })} />
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Hero Subtitle</label>
            <textarea
              value={form.hero_subtitle}
              onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            />
          </div>
        </div>

        {/* Section Toggles */}
        <div className="space-y-3">
          <h3 className="font-display text-base font-semibold">Sections Visibility</h3>
          {sectionToggles.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between py-2">
              <span className="text-sm text-foreground">{label}</span>
              <button onClick={() => setForm({ ...form, [key]: !form[key] })}>
                {form[key] ? (
                  <ToggleRight size={28} className="text-primary" />
                ) : (
                  <ToggleLeft size={28} className="text-muted-foreground" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {saving ? "Saving…" : "Save Landing Page"}
      </button>
    </div>
  );
}

// ─── Reusable Field ────────────────────────────
function FieldInput({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="text-sm font-medium text-foreground block mb-1">{label}</label>
      {type === "color" ? (
        <div className="flex items-center gap-3">
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-14 rounded border border-border cursor-pointer" />
          <span className="text-sm text-muted-foreground">{value}</span>
        </div>
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      )}
    </div>
  );
}
