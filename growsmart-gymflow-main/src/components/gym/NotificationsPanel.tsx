import { useEffect, useMemo } from "react";
import { Bell, AlertTriangle, CreditCard, Calendar, UserX, Clock } from "lucide-react";
import { useApiList } from "@/hooks/useSupabaseData";

interface Notification {
  id: string;
  type: "expiry" | "payment" | "attendance" | "alert";
  title: string;
  message: string;
  time: string;
  icon: typeof Bell;
  color: string;
}

export default function NotificationsPanel({ gymId }: { gymId: string }) {
  const members = useApiList<Record<string, unknown>>("members", { gym_id: gymId });
  const payments = useApiList<Record<string, unknown>>("payments", { gym_id: gymId });
  const attendance = useApiList<Record<string, unknown>>("attendance", { gym_id: gymId });

  useEffect(() => { members.refresh(); payments.refresh(); attendance.refresh(); }, [gymId]);

  const notifications = useMemo<Notification[]>(() => {
    const notifs: Notification[] = [];

    // Expired members
    const expired = members.data.filter((m) => m.status === "expired" || m.status === "inactive");
    expired.forEach((m) => {
      notifs.push({
        id: `exp-${m.id}`,
        type: "expiry",
        title: "Membership Expired",
        message: `${String(m.name || "Member")}'s membership has expired. Send a renewal reminder.`,
        time: m.joined_at ? new Date(String(m.joined_at)).toLocaleDateString("en-IN") : "Unknown",
        icon: UserX,
        color: "text-destructive",
      });
    });

    // Pending payments
    const pendingPayments = payments.data.filter((p) => p.status === "pending");
    pendingPayments.forEach((p) => {
      notifs.push({
        id: `pay-${p.id}`,
        type: "payment",
        title: "Payment Pending",
        message: `₹${Number(p.amount || 0).toLocaleString("en-IN")} payment is pending.`,
        time: p.created_at ? new Date(String(p.created_at)).toLocaleDateString("en-IN") : "—",
        icon: CreditCard,
        color: "text-amber-500",
      });
    });

    // Low attendance alert
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayCount = attendance.data.filter((a) => String(a.check_in || "").startsWith(todayStr)).length;
    const activeMembers = members.data.filter((m) => m.status === "active").length;
    if (activeMembers > 0 && todayCount < activeMembers * 0.3) {
      notifs.push({
        id: "low-attendance",
        type: "attendance",
        title: "Low Attendance Today",
        message: `Only ${todayCount} out of ${activeMembers} active members checked in today.`,
        time: "Today",
        icon: AlertTriangle,
        color: "text-amber-500",
      });
    }

    // Welcome notification
    if (notifs.length === 0) {
      notifs.push({
        id: "welcome",
        type: "alert",
        title: "All Good! 🎉",
        message: "No pending notifications. Your gym is running smoothly!",
        time: "Now",
        icon: Bell,
        color: "text-primary",
      });
    }

    return notifs;
  }, [members.data, payments.data, attendance.data]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Notifications</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Bell size={12} /> {notifications.length}
        </span>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div key={n.id} className="glass glass-hover rounded-xl p-4 flex items-start gap-4 transition-all">
            <div className={`rounded-lg p-2.5 bg-muted ${n.color}`}>
              <n.icon size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-sm">{n.title}</p>
                <span className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1">
                  <Clock size={10} /> {n.time}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
