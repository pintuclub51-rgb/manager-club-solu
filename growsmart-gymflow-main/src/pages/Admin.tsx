import { useEffect, useState, useCallback } from "react";
import { Loader2, Trash2, RefreshCw, LayoutDashboard, Building2, Users, FileText, Settings, Shield, Plus, ToggleLeft, ToggleRight, ClipboardList, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from "recharts";
import DashboardLayout, { type NavItem } from "@/components/DashboardLayout";
import { useApiList, useApiMutation } from "@/hooks/useSupabaseData";
import { supabase } from "@/integrations/supabase/client";
import SettingsPanel from "@/components/admin/SettingsPanel";

const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
  { label: "Analytics", icon: TrendingUp, id: "analytics" },
  { label: "Gyms", icon: Building2, id: "gyms" },
  { label: "Users & Roles", icon: Users, id: "users" },
  { label: "Leads", icon: FileText, id: "leads" },
  { label: "Audit Logs", icon: ClipboardList, id: "audit" },
  { label: "Settings", icon: Settings, id: "settings" },
];

type Lead = {
  id: string; name: string; email: string | null; phone: string | null;
  gym_name: string | null; message: string | null; status: string | null;
  source: string | null; created_at: string;
};

const Admin = () => {
  const [tab, setTab] = useState("dashboard");

  return (
    <DashboardLayout title="Admin Panel" navItems={navItems} activeTab={tab} onTabChange={setTab}>
      {tab === "dashboard" && <AdminDashboard />}
      {tab === "analytics" && <AnalyticsPanel />}
      {tab === "gyms" && <GymsPanel />}
      {tab === "users" && <UsersPanel />}
      {tab === "leads" && <LeadsPanel />}
      {tab === "audit" && <AuditLogsPanel />}
      {tab === "settings" && <SettingsPanel />}
    </DashboardLayout>
  );
};

// ─── Dashboard ─────────────────────────────────

function AdminDashboard() {
  const gyms = useApiList("gyms");
  const leads = useApiList<Lead>("leads");
  const members = useApiList("members");

  useEffect(() => { gyms.refresh(); leads.refresh(); members.refresh(); }, []);

  const stats = [
    { label: "Total Gyms", value: gyms.loading ? "…" : String(gyms.data.length), icon: Building2 },
    { label: "Total Members", value: members.loading ? "…" : String(members.data.length), icon: Users },
    { label: "Active Leads", value: leads.loading ? "…" : String(leads.data.length), icon: FileText },
    { label: "Security", value: "Active", icon: Shield },
  ];

  return (
    <div>
      <h2 className="mb-6 font-display text-xl font-bold">Platform Overview</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <s.icon size={20} className="text-primary" />
              <span className="text-sm text-muted-foreground">{s.label}</span>
            </div>
            <p className="font-display text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Analytics ─────────────────────────────────

const CHART_COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--destructive))", "hsl(var(--muted))"];

function AnalyticsPanel() {
  const gyms = useApiList<Record<string, unknown>>("gyms");
  const members = useApiList<Record<string, unknown>>("members");
  const payments = useApiList<Record<string, unknown>>("payments");
  const leads = useApiList<Lead>("leads");

  useEffect(() => { gyms.refresh(); members.refresh(); payments.refresh(); leads.refresh(); }, []);

  // Gyms by status
  const gymStatusData = (() => {
    const counts: Record<string, number> = {};
    gyms.data.forEach((g) => { const s = String(g.status || "active"); counts[s] = (counts[s] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  })();

  // Members joined per month (last 6 months)
  const memberTrend = (() => {
    const months: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
      months[key] = 0;
    }
    members.data.forEach((m) => {
      const d = new Date(String(m.joined_at || m.created_at || ""));
      const key = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
      if (key in months) months[key]++;
    });
    return Object.entries(months).map(([month, count]) => ({ month, count }));
  })();

  // Revenue per month
  const revenueTrend = (() => {
    const months: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
      months[key] = 0;
    }
    payments.data.forEach((p) => {
      const d = new Date(String(p.created_at || ""));
      const key = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
      if (key in months) months[key] += Number(p.amount || 0);
    });
    return Object.entries(months).map(([month, revenue]) => ({ month, revenue }));
  })();

  const totalRevenue = payments.data.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div>
      <h2 className="mb-6 font-display text-xl font-bold">Platform Analytics</h2>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">Total Gyms</p>
          <p className="font-display text-2xl font-bold">{gyms.data.length}</p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">Total Members</p>
          <p className="font-display text-2xl font-bold">{members.data.length}</p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">Total Revenue</p>
          <p className="font-display text-2xl font-bold text-primary">₹{totalRevenue.toLocaleString("en-IN")}</p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">Leads</p>
          <p className="font-display text-2xl font-bold">{leads.data.length}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Member Growth */}
        <div className="glass rounded-xl p-5">
          <h3 className="font-display text-base font-semibold mb-4">Member Growth (6 months)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={memberTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, color: "hsl(var(--foreground))" }} />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Trend */}
        <div className="glass rounded-xl p-5">
          <h3 className="font-display text-base font-semibold mb-4">Revenue Trend (6 months)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={revenueTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, color: "hsl(var(--foreground))" }} formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, "Revenue"]} />
              <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Gym Status Pie */}
        <div className="glass rounded-xl p-5">
          <h3 className="font-display text-base font-semibold mb-4">Gyms by Status</h3>
          {gymStatusData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No gym data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={gymStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`}>
                  {gymStatusData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, color: "hsl(var(--foreground))" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Gyms CRUD + Activate/Deactivate ───────────

function GymsPanel() {
  const { data, loading, refresh } = useApiList<Record<string, unknown>>("gyms");
  const { create, update, remove, loading: mutating } = useApiMutation("gyms");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", city: "" });

  useEffect(() => { refresh(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await create({ ...form, status: "active" });
    setForm({ name: "", city: "" });
    setShowForm(false);
    refresh();
  };

  const toggleGymStatus = async (gym: Record<string, unknown>) => {
    const newStatus = gym.status === "active" ? "inactive" : "active";
    await update(String(gym.id), { status: newStatus });
    refresh();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Gym Management</h2>
        <div className="flex gap-2">
          <button onClick={refresh} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <RefreshCw size={16} />
          </button>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <Plus size={16} /> Create Gym
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="glass rounded-xl p-5 mb-6 grid gap-3 sm:grid-cols-2">
          <input placeholder="Gym Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          <button type="submit" disabled={mutating} className="sm:col-span-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {mutating ? "Creating…" : "Create Gym"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : data.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <Building2 size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No gyms created yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((g) => {
            const isActive = g.status !== "inactive";
            return (
              <div key={String(g.id)} className="glass glass-hover rounded-xl p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{String(g.name || "—")}</h3>
                    <p className="text-sm text-muted-foreground">{String(g.city || "—")}</p>
                  </div>
                  <button onClick={() => { remove(String(g.id)); refresh(); }} className="text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${isActive ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>
                    {isActive ? "Active" : "Inactive"}
                  </span>
                  <button
                    onClick={() => toggleGymStatus(g)}
                    disabled={mutating}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {isActive ? <ToggleRight size={18} className="text-primary" /> : <ToggleLeft size={18} />}
                    {isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Users & Roles ─────────────────────────────

const ROLE_OPTIONS = ["user", "member", "staff", "gym_owner", "admin", "super_admin"];

function UsersPanel() {
  const [profiles, setProfiles] = useState<Record<string, unknown>[]>([]);
  const [gyms, setGyms] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [profileRes, gymRes] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("gyms").select("id, name"),
    ]);
    setProfiles((profileRes.data as Record<string, unknown>[]) || []);
    setGyms((gymRes.data as Record<string, unknown>[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const changeRole = async (userId: string, newRole: string) => {
    setUpdating(userId);
    await supabase.from("profiles").update({ role: newRole }).eq("user_id", userId);
    setProfiles((prev) => prev.map((p) => p.user_id === userId ? { ...p, role: newRole } : p));
    setUpdating(null);
  };

  const assignGym = async (userId: string, gymId: string) => {
    setUpdating(userId);
    await supabase.from("profiles").update({ gym_id: gymId || null }).eq("user_id", userId);
    setProfiles((prev) => prev.map((p) => p.user_id === userId ? { ...p, gym_id: gymId || null } : p));
    setUpdating(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Users & Roles ({profiles.length})</h2>
        <button onClick={fetchData} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : profiles.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <Users size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No users registered yet.</p>
        </div>
      ) : (
        <div className="glass rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/30">
              <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider">User</th>
              <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider">Email</th>
              <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider">Role</th>
              <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider">Gym</th>
              <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider hidden md:table-cell">Joined</th>
            </tr></thead>
            <tbody>
              {profiles.map((u) => (
                <tr key={String(u.id)} className="border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="rounded-full bg-primary/10 w-8 h-8 flex items-center justify-center text-xs font-bold text-primary">
                        {String(u.display_name || u.email || "?")[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium">{String(u.display_name || "—")}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{String(u.email || "—")}</td>
                  <td className="px-4 py-3">
                    <select
                      value={String(u.role || "user")}
                      onChange={(e) => changeRole(String(u.user_id), e.target.value)}
                      disabled={updating === String(u.user_id)}
                      className="rounded-lg border border-border bg-background px-2 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 capitalize"
                    >
                      {ROLE_OPTIONS.map((r) => <option key={r} value={r} className="capitalize">{r.replace("_", " ")}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={String(u.gym_id || "")}
                      onChange={(e) => assignGym(String(u.user_id), e.target.value)}
                      disabled={updating === String(u.user_id)}
                      className="rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 max-w-[140px]"
                    >
                      <option value="">No gym</option>
                      {gyms.map((g) => <option key={String(g.id)} value={String(g.id)}>{String(g.name)}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs hidden md:table-cell">
                    {u.created_at ? new Date(String(u.created_at)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Leads ─────────────────────────────────────

function LeadsPanel() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
    setLeads((data as Lead[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const deleteLead = async (id: string) => {
    await supabase.from("leads").delete().eq("id", id);
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Leads ({leads.length})</h2>
        <button onClick={fetchLeads} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : leads.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center"><p className="text-muted-foreground">No leads yet.</p></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {leads.map((lead) => (
            <div key={lead.id} className="glass glass-hover rounded-xl p-5">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-foreground">{lead.name}</h3>
                <button onClick={() => deleteLead(lead.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
              {lead.email && <p className="mt-1 text-sm text-muted-foreground">{lead.email}</p>}
              {lead.phone && <p className="text-sm text-muted-foreground">{lead.phone}</p>}
              {lead.gym_name && <p className="text-sm text-primary">{lead.gym_name}</p>}
              {lead.message && <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{lead.message}</p>}
              <p className="mt-3 text-xs text-muted-foreground">
                {new Date(lead.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Audit Logs ────────────────────────────────

function AuditLogsPanel() {
  return (
    <div>
      <h2 className="mb-6 font-display text-xl font-bold">Audit Logs</h2>
      <div className="glass rounded-xl p-8 text-center">
        <ClipboardList size={48} className="mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">Audit logging will be available in a future update. Actions like member creation, attendance marking, and gym onboarding will appear here.</p>
      </div>
    </div>
  );
}

// ─── Settings (uses dedicated component) ──────

export default Admin;
