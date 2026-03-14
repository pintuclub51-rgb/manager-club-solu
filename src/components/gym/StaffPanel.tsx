import { useState, useEffect } from "react";
import { UserCog, Plus, Loader2, Trash2 } from "lucide-react";
import { useApiList, useApiMutation } from "@/hooks/useSupabaseData";

export default function StaffPanel({ gymId }: { gymId: string }) {
  const { data, loading, refresh } = useApiList<Record<string, unknown>>("staff", { gym_id: gymId });
  const { create, remove, loading: mutating } = useApiMutation("staff");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "trainer" });

  useEffect(() => { refresh(); }, [gymId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await create({ ...form, gym_id: gymId });
    setForm({ name: "", email: "", role: "trainer" });
    setShowForm(false);
    refresh();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Staff Management</h2>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus size={16} /> Add Staff
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="glass rounded-xl p-5 mb-6 grid gap-3 sm:grid-cols-3">
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
            <option value="trainer">Trainer</option>
            <option value="receptionist">Receptionist</option>
            <option value="manager">Manager</option>
          </select>
          <button type="submit" disabled={mutating} className="sm:col-span-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {mutating ? "Adding…" : "Save Staff"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : data.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <UserCog size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No staff added yet.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((s) => (
            <div key={String(s.id)} className="glass glass-hover rounded-xl p-5 flex items-start justify-between">
              <div>
                <p className="font-semibold">{String(s.name || "—")}</p>
                <p className="text-sm text-muted-foreground">{String(s.email || "—")}</p>
                <span className="mt-1 inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary capitalize">{String(s.role || "staff")}</span>
              </div>
              <button onClick={() => { remove(String(s.id)); refresh(); }} className="text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
