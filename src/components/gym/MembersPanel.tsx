import { useState, useEffect, useMemo } from "react";
import { Users, Plus, Loader2, RefreshCw, Trash2, Pencil, Search, X, Eye, UserPlus, Phone, Mail, Calendar } from "lucide-react";
import { useApiList, useApiMutation } from "@/hooks/useSupabaseData";

interface MemberFormData {
  name: string;
  phone: string;
  plan: string;
  status: string;
}

export default function MembersPanel({ gymId }: { gymId: string }) {
  const { data, loading, refresh } = useApiList<Record<string, unknown>>("members", { gym_id: gymId });
  const { create, update, remove, loading: mutating } = useApiMutation("members");
  const plansApi = useApiList<Record<string, unknown>>("plans", { gym_id: gymId });
  const staffApi = useApiList<Record<string, unknown>>("staff", { gym_id: gymId });
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [viewMember, setViewMember] = useState<Record<string, unknown> | null>(null);
  const [form, setForm] = useState<MemberFormData>({ name: "", phone: "", plan: "", status: "active" });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => { refresh(); plansApi.refresh(); staffApi.refresh(); }, [gymId]);

  const filtered = useMemo(() => {
    let list = data;
    if (statusFilter !== "all") list = list.filter((m) => m.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((m) =>
        String(m.name || "").toLowerCase().includes(q) ||
        String(m.phone || "").includes(q)
      );
    }
    return list;
  }, [data, search, statusFilter]);

  const resetForm = () => { setForm({ name: "", phone: "", plan: "", status: "active" }); setEditId(null); setShowForm(false); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      await update(editId, { ...form, gym_id: gymId });
    } else {
      await create({ ...form, gym_id: gymId });
    }
    resetForm();
    refresh();
  };

  const startEdit = (m: Record<string, unknown>) => {
    setForm({ name: String(m.name || ""), phone: String(m.phone || ""), plan: String(m.plan || ""), status: String(m.status || "active") });
    setEditId(String(m.id));
    setShowForm(true);
  };

  const activeCount = data.filter((m) => m.status === "active").length;
  const expiredCount = data.filter((m) => m.status === "expired" || m.status === "inactive").length;

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid gap-3 grid-cols-3">
        <div className="glass rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="font-display text-2xl font-bold">{loading ? "…" : data.length}</p>
        </div>
        <div className="glass rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Active</p>
          <p className="font-display text-2xl font-bold text-emerald-500">{loading ? "…" : activeCount}</p>
        </div>
        <div className="glass rounded-xl p-4">
          <p className="text-xs text-muted-foreground">Expired</p>
          <p className="font-display text-2xl font-bold text-destructive">{loading ? "…" : expiredCount}</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 flex-1">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input placeholder="Search members…" value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-background pl-9 pr-8 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
            {search && <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X size={14} /></button>}
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="expired">Expired</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={refresh} className="rounded-lg border border-border p-2.5 text-muted-foreground hover:text-foreground transition-colors"><RefreshCw size={16} /></button>
          <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <UserPlus size={16} /> Add Member
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="glass rounded-xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold">{editId ? "Edit Member" : "Add New Member"}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Full Name *</label>
              <input placeholder="Enter name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Phone</label>
              <input placeholder="+91 XXXXXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Membership Plan</label>
              <select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option value="">Select Plan</option>
                {plansApi.data.map((p) => (
                  <option key={String(p.id)} value={String(p.name)}>{String(p.name)} — ₹{String(p.price)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="expired">Expired</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={mutating} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
              {mutating ? "Saving…" : editId ? "Update" : "Add Member"}
            </button>
            <button type="button" onClick={resetForm} className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted-foreground hover:text-foreground">Cancel</button>
          </div>
        </form>
      )}

      {/* Member Profile Modal */}
      {viewMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setViewMember(null)}>
          <div className="glass rounded-2xl p-6 w-full max-w-md space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Member Profile</h3>
              <button onClick={() => setViewMember(null)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
            </div>
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-primary/10 p-4">
                <Users size={28} className="text-primary" />
              </div>
              <div>
                <p className="font-display text-lg font-bold">{String(viewMember.name || "—")}</p>
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${viewMember.status === "active" ? "bg-emerald-500/10 text-emerald-500" : "bg-destructive/10 text-destructive"}`}>
                  {String(viewMember.status || "active")}
                </span>
              </div>
            </div>
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-sm"><Phone size={14} className="text-muted-foreground" /><span>{String(viewMember.phone || "Not provided")}</span></div>
              <div className="flex items-center gap-3 text-sm"><CreditCardIcon size={14} className="text-muted-foreground" /><span>Plan: {String(viewMember.plan || "None")}</span></div>
              <div className="flex items-center gap-3 text-sm"><Calendar size={14} className="text-muted-foreground" /><span>Joined: {viewMember.joined_at ? new Date(String(viewMember.joined_at)).toLocaleDateString("en-IN") : "—"}</span></div>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => { startEdit(viewMember); setViewMember(null); }} className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Edit</button>
              <button onClick={() => setViewMember(null)} className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Members Table */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center">
          <Users size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">{search ? "No members match your search." : "No members yet. Click \"Add Member\" to get started."}</p>
        </div>
      ) : (
        <div className="glass rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider">Member</th>
                <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider hidden sm:table-cell">Phone</th>
                <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider hidden md:table-cell">Plan</th>
                <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider hidden lg:table-cell">Joined</th>
                <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-right text-xs text-muted-foreground font-medium uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={String(m.id)} className="border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-primary/10 w-8 h-8 flex items-center justify-center text-xs font-bold text-primary">
                        {String(m.name || "?")[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium">{String(m.name || "—")}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{String(m.phone || "—")}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="inline-flex rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">{String(m.plan || "None")}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">
                    {m.joined_at ? new Date(String(m.joined_at)).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      m.status === "active" ? "bg-emerald-500/10 text-emerald-500" :
                      m.status === "expired" ? "bg-destructive/10 text-destructive" :
                      "bg-muted text-muted-foreground"
                    }`}>{String(m.status || "active")}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setViewMember(m)} className="rounded-lg p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Eye size={15} /></button>
                      <button onClick={() => startEdit(m)} className="rounded-lg p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Pencil size={15} /></button>
                      <button onClick={() => { remove(String(m.id)); refresh(); }} className="rounded-lg p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 size={15} /></button>
                    </div>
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

function CreditCardIcon({ size, className }: { size: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>;
}
