import { useState, useEffect } from "react";
import { LayoutDashboard, CalendarCheck, CreditCard, Dumbbell, Apple, Loader2, Bell, User, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import DashboardLayout, { type NavItem } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
  { label: "My Profile", icon: User, id: "profile" },
  { label: "Attendance", icon: CalendarCheck, id: "attendance" },
  { label: "Payments", icon: CreditCard, id: "payments" },
  { label: "Workouts", icon: Dumbbell, id: "workouts" },
  { label: "Diet Plan", icon: Apple, id: "diet" },
];

const chartTooltipStyle = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 8,
  color: "hsl(var(--foreground))",
  fontSize: 12,
};

const MemberDashboard = () => {
  const [tab, setTab] = useState("dashboard");
  const { user } = useAuth();
  const gymId = user?.gym_id || "";

  return (
    <DashboardLayout title="My Dashboard" navItems={navItems} activeTab={tab} onTabChange={setTab}>
      {tab === "dashboard" && <MemberOverview gymId={gymId} userId={user?.id || ""} />}
      {tab === "profile" && <ProfilePanel userId={user?.id || ""} email={user?.email || ""} />}
      {tab === "attendance" && <AttendanceHistory gymId={gymId} userId={user?.id || ""} />}
      {tab === "payments" && <PaymentsPanel gymId={gymId} userId={user?.id || ""} />}
      {tab === "workouts" && <WorkoutPlanView gymId={gymId} userId={user?.id || ""} />}
      {tab === "diet" && <DietPlanView gymId={gymId} userId={user?.id || ""} />}
    </DashboardLayout>
  );
};

function MemberOverview({ gymId, userId }: { gymId: string; userId: string }) {
  const [attendance, setAttendance] = useState<Record<string, unknown>[]>([]);
  const [payments, setPayments] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      const [att, pay] = await Promise.all([
        gymId ? (supabase.from("attendance").select("*").eq("gym_id", gymId)) : Promise.resolve({ data: [] }),
        gymId ? (supabase.from("payments").select("*").eq("gym_id", gymId)) : Promise.resolve({ data: [] }),
      ]);
      setAttendance((att.data as Record<string, unknown>[]) || []);
      setPayments((pay.data as Record<string, unknown>[]) || []);
      setLoading(false);
    }
    fetch();
  }, [gymId]);

  // Weekly attendance chart
  const weeklyData = (() => {
    const days: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en-IN", { weekday: "short" });
      const dateStr = d.toISOString().slice(0, 10);
      days[key] = attendance.filter((a) => String(a.check_in || "").startsWith(dateStr)).length;
    }
    return Object.entries(days).map(([day, count]) => ({ day, count }));
  })();

  const totalPaid = payments.reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-bold">Welcome Back! 👋</h2>

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="rounded-lg bg-primary/10 p-2"><CalendarCheck size={16} className="text-primary" /></div>
            <span className="text-xs text-muted-foreground">Total Check-ins</span>
          </div>
          <p className="font-display text-xl font-bold">{loading ? "…" : attendance.length}</p>
        </div>
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="rounded-lg bg-emerald-500/10 p-2"><CreditCard size={16} className="text-emerald-500" /></div>
            <span className="text-xs text-muted-foreground">Total Paid</span>
          </div>
          <p className="font-display text-xl font-bold">₹{loading ? "…" : totalPaid.toLocaleString("en-IN")}</p>
        </div>
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="rounded-lg bg-blue-500/10 p-2"><Dumbbell size={16} className="text-blue-500" /></div>
            <span className="text-xs text-muted-foreground">Workout Plan</span>
          </div>
          <p className="font-display text-xl font-bold">Active</p>
        </div>
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="rounded-lg bg-amber-500/10 p-2"><Apple size={16} className="text-amber-500" /></div>
            <span className="text-xs text-muted-foreground">Diet Plan</span>
          </div>
          <p className="font-display text-xl font-bold">Active</p>
        </div>
      </div>

      <div className="glass rounded-xl p-5">
        <h3 className="font-display text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">This Week's Activity</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
            <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ProfilePanel({ userId, email }: { userId: string; email: string }) {
  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-bold">My Profile</h2>
      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="rounded-full bg-primary/10 p-5">
            <User size={32} className="text-primary" />
          </div>
          <div>
            <p className="font-display text-lg font-bold">{email.split("@")[0]}</p>
            <p className="text-sm text-muted-foreground">{email}</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-border/30">
            <span className="text-sm text-muted-foreground">User ID</span>
            <span className="text-sm font-mono">{userId.slice(0, 12)}…</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border/30">
            <span className="text-sm text-muted-foreground">Role</span>
            <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">Member</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AttendanceHistory({ gymId, userId }: { gymId: string; userId: string }) {
  const [data, setData] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      if (!gymId) { setLoading(false); return; }
      const { data: rows } = await supabase.from("attendance").select("*").eq("gym_id", gymId).order("check_in", { ascending: false });
      setData((rows as Record<string, unknown>[]) || []);
      setLoading(false);
    }
    fetch();
  }, [gymId]);

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-bold">Attendance History</h2>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : data.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center">
          <CalendarCheck size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No attendance records yet.</p>
        </div>
      ) : (
        <div className="glass rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/30">
              <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider">Time</th>
              <th className="px-4 py-3 text-left text-xs text-muted-foreground font-medium uppercase tracking-wider">Status</th>
            </tr></thead>
            <tbody>
              {data.map((a, i) => {
                const dt = new Date(String(a.check_in || ""));
                return (
                  <tr key={i} className="border-b border-border/30 last:border-0">
                    <td className="px-4 py-3">{dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="px-4 py-3 text-muted-foreground">{dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="px-4 py-3"><span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-500">Present</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PaymentsPanel({ gymId, userId }: { gymId: string; userId: string }) {
  const [data, setData] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      if (!gymId) { setLoading(false); return; }
      const { data: rows } = await supabase.from("payments").select("*").eq("gym_id", gymId).order("created_at", { ascending: false });
      setData((rows as Record<string, unknown>[]) || []);
      setLoading(false);
    }
    fetch();
  }, [gymId]);

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-bold">Payment History</h2>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : data.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center">
          <CreditCard size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No payment records found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((p, i) => (
            <div key={i} className="glass glass-hover rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2.5"><CreditCard size={16} className="text-primary" /></div>
                <div>
                  <p className="text-sm font-medium">Payment</p>
                  <p className="text-xs text-muted-foreground">{p.created_at ? new Date(String(p.created_at)).toLocaleDateString("en-IN") : "—"}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-display font-bold text-primary">₹{Number(p.amount || 0).toLocaleString("en-IN")}</p>
                <span className={`text-xs font-medium ${p.status === "paid" ? "text-emerald-500" : "text-amber-500"}`}>{String(p.status || "pending")}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function WorkoutPlanView({ gymId, userId }: { gymId: string; userId: string }) {
  const [data, setData] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      if (!gymId) { setLoading(false); return; }
      const { data: rows } = await supabase.from("workout_plans").select("*").eq("gym_id", gymId);
      setData((rows as Record<string, unknown>[]) || []);
      setLoading(false);
    }
    fetch();
  }, [gymId]);

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-bold">My Workout Plan</h2>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : data.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center">
          <Dumbbell size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No workout plan assigned yet. Ask your trainer!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.map((w, i) => (
            <div key={i} className="glass glass-hover rounded-xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="rounded-lg bg-blue-500/10 p-2"><Dumbbell size={16} className="text-blue-500" /></div>
                <h3 className="font-display font-semibold">{String(w.name || `Plan ${i + 1}`)}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{String(w.description || "No description")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DietPlanView({ gymId, userId }: { gymId: string; userId: string }) {
  const [data, setData] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      if (!gymId) { setLoading(false); return; }
      const { data: rows } = await supabase.from("diet_plans").select("*").eq("gym_id", gymId);
      setData((rows as Record<string, unknown>[]) || []);
      setLoading(false);
    }
    fetch();
  }, [gymId]);

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-bold">My Diet Plan</h2>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : data.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center">
          <Apple size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No diet plan assigned yet. Ask your trainer!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.map((d, i) => (
            <div key={i} className="glass glass-hover rounded-xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="rounded-lg bg-amber-500/10 p-2"><Apple size={16} className="text-amber-500" /></div>
                <h3 className="font-display font-semibold">{String(d.name || `Plan ${i + 1}`)}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{String(d.description || "No description")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MemberDashboard;
