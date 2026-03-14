import { useState, useEffect } from "react";
import { LayoutDashboard, Users, CalendarCheck, ClipboardList, Loader2, RefreshCw } from "lucide-react";
import DashboardLayout, { type NavItem } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { useApiList, useApiMutation } from "@/hooks/useSupabaseData";

const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
  { label: "My Members", icon: Users, id: "members" },
  { label: "Attendance", icon: CalendarCheck, id: "attendance" },
  { label: "Tasks", icon: ClipboardList, id: "tasks" },
];

const StaffDashboard = () => {
  const [tab, setTab] = useState("dashboard");
  const { user } = useAuth();
  const gymId = user?.gym_id || "";

  return (
    <DashboardLayout title="Staff Dashboard" navItems={navItems} activeTab={tab} onTabChange={setTab}>
      {tab === "dashboard" && <StaffOverview gymId={gymId} />}
      {tab === "members" && <MyMembersPanel gymId={gymId} />}
      {tab === "attendance" && <MarkAttendancePanel gymId={gymId} />}
      {tab === "tasks" && <TasksPanel />}
    </DashboardLayout>
  );
};

function StaffOverview({ gymId }: { gymId: string }) {
  const members = useApiList("members", { gym_id: gymId });
  const attendance = useApiList("attendance", { gym_id: gymId, date: new Date().toISOString().slice(0, 10) });

  useEffect(() => { members.refresh(); attendance.refresh(); }, [gymId]);

  return (
    <div>
      <h2 className="mb-6 font-display text-xl font-bold">Staff Overview</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <Users size={20} className="text-primary" />
            <span className="text-sm text-muted-foreground">Assigned Members</span>
          </div>
          <p className="font-display text-2xl font-bold">{members.loading ? "…" : String(members.data.length)}</p>
        </div>
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <CalendarCheck size={20} className="text-primary" />
            <span className="text-sm text-muted-foreground">Today Checked In</span>
          </div>
          <p className="font-display text-2xl font-bold">{attendance.loading ? "…" : String(attendance.data.length)}</p>
        </div>
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <ClipboardList size={20} className="text-primary" />
            <span className="text-sm text-muted-foreground">Pending Tasks</span>
          </div>
          <p className="font-display text-2xl font-bold">—</p>
        </div>
      </div>
    </div>
  );
}

function MyMembersPanel({ gymId }: { gymId: string }) {
  const { data, loading, refresh } = useApiList<Record<string, unknown>>("members", { gym_id: gymId });

  useEffect(() => { refresh(); }, [gymId]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">My Assigned Members</h2>
        <button onClick={refresh} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <RefreshCw size={16} />
        </button>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : data.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <Users size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No members assigned to you yet.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((m) => (
            <div key={String(m.id)} className="glass glass-hover rounded-xl p-5">
              <p className="font-semibold">{String(m.name || m.display_name || "—")}</p>
              <p className="text-sm text-muted-foreground">{String(m.email || "—")}</p>
              <p className="text-sm text-muted-foreground">{String(m.phone || "—")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MarkAttendancePanel({ gymId }: { gymId: string }) {
  const { data: members, refresh } = useApiList<Record<string, unknown>>("members", { gym_id: gymId });
  const { create, loading: marking } = useApiMutation("attendance");
  const [marked, setMarked] = useState<string[]>([]);

  useEffect(() => { refresh(); }, [gymId]);

  const markAttendance = async (memberId: string) => {
    await create({ member_id: memberId, gym_id: gymId, date: new Date().toISOString().slice(0, 10) });
    setMarked((prev) => [...prev, memberId]);
  };

  return (
    <div>
      <h2 className="mb-6 font-display text-xl font-bold">Mark Attendance</h2>
      {members.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <CalendarCheck size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No members available.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => {
            const id = String(m.id);
            const done = marked.includes(id);
            return (
              <div key={id} className="glass rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{String(m.name || m.display_name || "—")}</p>
                  <p className="text-xs text-muted-foreground">{String(m.email || "")}</p>
                </div>
                <button
                  onClick={() => markAttendance(id)}
                  disabled={done || marking}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${done ? "bg-primary/20 text-primary cursor-default" : "bg-primary text-primary-foreground hover:opacity-90"}`}
                >
                  {done ? "✓ Present" : "Mark"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TasksPanel() {
  return (
    <div>
      <h2 className="mb-6 font-display text-xl font-bold">My Tasks</h2>
      <div className="glass rounded-xl p-8 text-center">
        <ClipboardList size={48} className="mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">Tasks from your gym owner will appear here.</p>
      </div>
    </div>
  );
}

export default StaffDashboard;
