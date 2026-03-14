import { useEffect, useMemo } from "react";
import { Users, CalendarCheck, UserCog, CreditCard, UserX, TrendingUp, IndianRupee, Activity } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { useApiList } from "@/hooks/useSupabaseData";

const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--destructive))", "hsl(var(--muted-foreground))"];

const chartTooltipStyle = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 8,
  color: "hsl(var(--foreground))",
  fontSize: 12,
};

export default function OverviewPanel({ gymId }: { gymId: string }) {
  const members = useApiList<Record<string, unknown>>("members", { gym_id: gymId });
  const attendance = useApiList<Record<string, unknown>>("attendance", { gym_id: gymId });
  const staff = useApiList<Record<string, unknown>>("staff", { gym_id: gymId });
  const payments = useApiList<Record<string, unknown>>("payments", { gym_id: gymId });
  const plans = useApiList<Record<string, unknown>>("plans", { gym_id: gymId });

  useEffect(() => {
    members.refresh();
    attendance.refresh();
    staff.refresh();
    payments.refresh();
    plans.refresh();
  }, [gymId]);

  const activeMembers = members.data.filter((m) => m.status !== "expired" && m.status !== "inactive");
  const expiredMembers = members.data.filter((m) => m.status === "expired" || m.status === "inactive");
  const totalRevenue = payments.data.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  // Today's attendance
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayAttendance = attendance.data.filter((a) => String(a.check_in || "").startsWith(todayStr));

  // Member growth trend (last 6 months)
  const memberTrend = useMemo(() => {
    const months: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months[d.toLocaleDateString("en-IN", { month: "short" })] = 0;
    }
    members.data.forEach((m) => {
      const d = new Date(String(m.joined_at || ""));
      const key = d.toLocaleDateString("en-IN", { month: "short" });
      if (key in months) months[key]++;
    });
    return Object.entries(months).map(([month, count]) => ({ month, count }));
  }, [members.data]);

  // Revenue trend (last 6 months)
  const revenueTrend = useMemo(() => {
    const months: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months[d.toLocaleDateString("en-IN", { month: "short" })] = 0;
    }
    payments.data.forEach((p) => {
      const d = new Date(String(p.created_at || ""));
      const key = d.toLocaleDateString("en-IN", { month: "short" });
      if (key in months) months[key] += Number(p.amount || 0);
    });
    return Object.entries(months).map(([month, revenue]) => ({ month, revenue }));
  }, [payments.data]);

  // Attendance trend (last 7 days)
  const attendanceTrend = useMemo(() => {
    const days: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en-IN", { weekday: "short" });
      const dateStr = d.toISOString().slice(0, 10);
      days[key] = attendance.data.filter((a) => String(a.check_in || "").startsWith(dateStr)).length;
    }
    return Object.entries(days).map(([day, count]) => ({ day, count }));
  }, [attendance.data]);

  // Member status pie
  const statusPie = useMemo(() => {
    const counts: Record<string, number> = {};
    members.data.forEach((m) => {
      const s = String(m.status || "active");
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [members.data]);

  const stats = [
    { icon: Users, label: "Total Members", value: members.loading ? "…" : String(members.data.length), color: "text-primary", bg: "bg-primary/10" },
    { icon: Activity, label: "Active Members", value: members.loading ? "…" : String(activeMembers.length), color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { icon: UserX, label: "Expired", value: members.loading ? "…" : String(expiredMembers.length), color: "text-destructive", bg: "bg-destructive/10" },
    { icon: CalendarCheck, label: "Today Check-ins", value: attendance.loading ? "…" : String(todayAttendance.length), color: "text-blue-500", bg: "bg-blue-500/10" },
    { icon: IndianRupee, label: "Total Revenue", value: payments.loading ? "…" : `₹${totalRevenue.toLocaleString("en-IN")}`, color: "text-primary", bg: "bg-primary/10" },
    { icon: UserCog, label: "Staff", value: staff.loading ? "…" : String(staff.data.length), color: "text-violet-500", bg: "bg-violet-500/10" },
    { icon: CreditCard, label: "Plans", value: plans.loading ? "…" : String(plans.data.length), color: "text-cyan-500", bg: "bg-cyan-500/10" },
    { icon: TrendingUp, label: "Attendance Rate", value: members.data.length > 0 ? `${Math.round((todayAttendance.length / members.data.length) * 100)}%` : "—", color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Dashboard Overview</h2>
        <span className="text-xs text-muted-foreground">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-xl p-4 transition-all hover:scale-[1.02]">
            <div className="flex items-center gap-2.5 mb-2">
              <div className={`rounded-lg p-2 ${s.bg}`}>
                <s.icon size={16} className={s.color} />
              </div>
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
            <p className="font-display text-xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-xl p-5">
          <h3 className="font-display text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">Member Growth</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={memberTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-xl p-5">
          <h3 className="font-display text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueTrend}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <Tooltip contentStyle={chartTooltipStyle} formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, "Revenue"]} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#revGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-xl p-5">
          <h3 className="font-display text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">Weekly Attendance</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={attendanceTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-xl p-5">
          <h3 className="font-display text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">Member Status</h3>
          {statusPie.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-12">No member data</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={40} label={({ name, value }) => `${name}: ${value}`}>
                  {statusPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={chartTooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass rounded-xl p-5">
        <h3 className="font-display text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">Recent Payments</h3>
        {payments.data.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No payments yet</p>
        ) : (
          <div className="space-y-2">
            {payments.data.slice(0, 5).map((p, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <IndianRupee size={14} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Payment #{String(p.id || "").slice(0, 8)}</p>
                    <p className="text-xs text-muted-foreground">{p.created_at ? new Date(String(p.created_at)).toLocaleDateString("en-IN") : "—"}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-primary">₹{Number(p.amount || 0).toLocaleString("en-IN")}</p>
                  <span className={`text-xs font-medium ${p.status === "paid" ? "text-emerald-500" : "text-amber-500"}`}>{String(p.status || "pending")}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
