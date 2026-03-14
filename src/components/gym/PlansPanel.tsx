import { useState, useEffect } from "react";
import { CreditCard, Plus, Loader2, Trash2, Pencil, QrCode } from "lucide-react";
import { useApiList, useApiMutation } from "@/hooks/useSupabaseData";
import UpiPaymentDialog from "./UpiPaymentDialog";

export default function PlansPanel({ gymId }: { gymId: string }) {
  const { data, loading, refresh } = useApiList<Record<string, unknown>>("plans", { gym_id: gymId });
  const { create, update, remove, loading: mutating } = useApiMutation("plans");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", price: "", duration_days: "30" });
  const [payPlan, setPayPlan] = useState<Record<string, unknown> | null>(null);

  useEffect(() => { refresh(); }, [gymId]);

  const resetForm = () => {
    setForm({ name: "", price: "", duration_days: "30" });
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { name: form.name, price: Number(form.price), duration_days: Number(form.duration_days), gym_id: gymId };
    if (editId) {
      await update(editId, payload);
    } else {
      await create(payload);
    }
    resetForm();
    refresh();
  };

  const startEdit = (p: Record<string, unknown>) => {
    setForm({
      name: String(p.name || ""),
      price: String(p.price || ""),
      duration_days: String(p.duration_days || "30"),
    });
    setEditId(String(p.id));
    setShowForm(true);
  };

  const durationLabel = (days: number) => {
    if (days >= 365) return `${Math.round(days / 365)} Year`;
    if (days >= 30) return `${Math.round(days / 30)} Month${Math.round(days / 30) > 1 ? "s" : ""}`;
    return `${days} Days`;
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Membership Plans</h2>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus size={16} /> Add Plan
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass rounded-xl p-5 mb-6 grid gap-3 sm:grid-cols-3">
          <input placeholder="Plan Name (e.g. Monthly Basic)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          <input type="number" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required min="0" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          <select value={form.duration_days} onChange={(e) => setForm({ ...form, duration_days: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
            <option value="30">1 Month (30 days)</option>
            <option value="90">3 Months (90 days)</option>
            <option value="180">6 Months (180 days)</option>
            <option value="365">1 Year (365 days)</option>
          </select>
          <div className="sm:col-span-3 flex gap-2">
            <button type="submit" disabled={mutating} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
              {mutating ? "Saving…" : editId ? "Update Plan" : "Save Plan"}
            </button>
            {editId && (
              <button type="button" onClick={resetForm} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Cancel</button>
            )}
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : data.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <CreditCard size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No plans created yet. Click "Add Plan" to get started.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {data.map((plan) => (
            <div key={String(plan.id)} className="glass glass-hover rounded-xl p-6 flex flex-col">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-display text-xl font-bold">{String(plan.name)}</h3>
                <div className="flex gap-1.5">
                  <button onClick={() => startEdit(plan)} className="text-muted-foreground hover:text-primary transition-colors"><Pencil size={15} /></button>
                  <button onClick={() => { remove(String(plan.id)); refresh(); }} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={15} /></button>
                </div>
              </div>
              <p className="mt-2 mb-1">
                <span className="font-display text-3xl font-bold text-primary">₹{String(plan.price)}</span>
              </p>
              <p className="text-sm text-muted-foreground mb-3">{durationLabel(Number(plan.duration_days || 30))}</p>
              <button
                onClick={() => setPayPlan(plan)}
                className="flex items-center justify-center gap-2 w-full rounded-lg border border-primary text-primary px-3 py-2 text-sm font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <QrCode size={16} /> Pay via UPI
              </button>
            </div>
          ))}
        </div>
      )}

      <UpiPaymentDialog
        open={!!payPlan}
        onClose={() => setPayPlan(null)}
        planName={String(payPlan?.name || "")}
        amount={Number(payPlan?.price || 0)}
      />
    </div>
  );
}
