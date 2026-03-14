import { useEffect, useMemo } from "react";
import { FileText, Download, Users, IndianRupee, CalendarCheck, TrendingUp } from "lucide-react";
import { useApiList } from "@/hooks/useSupabaseData";

export default function ReportsPanel({ gymId }: { gymId: string }) {
  const members = useApiList<Record<string, unknown>>("members", { gym_id: gymId });
  const payments = useApiList<Record<string, unknown>>("payments", { gym_id: gymId });
  const attendance = useApiList<Record<string, unknown>>("attendance", { gym_id: gymId });

  useEffect(() => { members.refresh(); payments.refresh(); attendance.refresh(); }, [gymId]);

  const totalRevenue = payments.data.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const activeMembers = members.data.filter((m) => m.status === "active").length;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayCheckins = attendance.data.filter((a) => String(a.check_in || "").startsWith(todayStr)).length;

  const downloadCSV = (type: "members" | "payments" | "attendance") => {
    let csv = "";
    if (type === "members") {
      csv = "Name,Phone,Plan,Status,Joined\n";
      members.data.forEach((m) => {
        csv += `"${m.name}","${m.phone || ""}","${m.plan || ""}","${m.status || ""}","${m.joined_at || ""}"\n`;
      });
    } else if (type === "payments") {
      csv = "Amount,Status,Date\n";
      payments.data.forEach((p) => {
        csv += `${p.amount},"${p.status || ""}","${p.created_at || ""}"\n`;
      });
    } else {
      csv = "Member ID,Check-in\n";
      attendance.data.forEach((a) => {
        csv += `"${a.member_id || ""}","${a.check_in || ""}"\n`;
      });
    }
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${type}-report-${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reports = [
    { title: "Members Report", desc: `${members.data.length} total members, ${activeMembers} active`, icon: Users, color: "text-primary", bg: "bg-primary/10", type: "members" as const },
    { title: "Revenue Report", desc: `Total revenue: ₹${totalRevenue.toLocaleString("en-IN")}`, icon: IndianRupee, color: "text-emerald-500", bg: "bg-emerald-500/10", type: "payments" as const },
    { title: "Attendance Report", desc: `${todayCheckins} check-ins today, ${attendance.data.length} total`, icon: CalendarCheck, color: "text-blue-500", bg: "bg-blue-500/10", type: "attendance" as const },
  ];

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-bold">Reports & Exports</h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((r) => (
          <div key={r.title} className="glass glass-hover rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className={`rounded-lg p-2.5 ${r.bg}`}>
                <r.icon size={20} className={r.color} />
              </div>
              <div>
                <p className="font-medium text-sm">{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.desc}</p>
              </div>
            </div>
            <button onClick={() => downloadCSV(r.type)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors">
              <Download size={14} /> Download CSV
            </button>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="glass rounded-xl p-5">
        <h3 className="font-display text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">Quick Summary</h3>
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs text-muted-foreground">Active Rate</p>
            <p className="font-display text-xl font-bold">{members.data.length > 0 ? `${Math.round((activeMembers / members.data.length) * 100)}%` : "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Avg Revenue/Member</p>
            <p className="font-display text-xl font-bold">{members.data.length > 0 ? `₹${Math.round(totalRevenue / members.data.length).toLocaleString("en-IN")}` : "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Today Attendance</p>
            <p className="font-display text-xl font-bold">{todayCheckins}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Payments</p>
            <p className="font-display text-xl font-bold">{payments.data.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
