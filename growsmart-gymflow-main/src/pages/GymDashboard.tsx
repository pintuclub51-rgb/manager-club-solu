import { useState } from "react";
import { LayoutDashboard, Users, CalendarCheck, UserCog, CreditCard, Settings, Bot, Apple, Dumbbell, Bell, FileText, TrendingUp } from "lucide-react";
import DashboardLayout, { type NavItem } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import OverviewPanel from "@/components/gym/OverviewPanel";
import MembersPanel from "@/components/gym/MembersPanel";
import AttendancePanel from "@/components/gym/AttendancePanel";
import StaffPanel from "@/components/gym/StaffPanel";
import PlansPanel from "@/components/gym/PlansPanel";
import { DietPlanPanel, WorkoutPlanPanel } from "@/components/gym/DietWorkoutPanel";
import NotificationsPanel from "@/components/gym/NotificationsPanel";
import ReportsPanel from "@/components/gym/ReportsPanel";

const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
  { label: "Members", icon: Users, id: "members" },
  { label: "Attendance", icon: CalendarCheck, id: "attendance" },
  { label: "Staff", icon: UserCog, id: "staff" },
  { label: "Plans & Fees", icon: CreditCard, id: "plans" },
  { label: "Diet Plans", icon: Apple, id: "diet" },
  { label: "Workouts", icon: Dumbbell, id: "workouts" },
  { label: "Notifications", icon: Bell, id: "notifications" },
  { label: "Reports", icon: FileText, id: "reports" },
  { label: "AI Assistant", icon: Bot, id: "ai" },
  { label: "Settings", icon: Settings, id: "settings" },
];

const GymDashboard = () => {
  const [tab, setTab] = useState("dashboard");
  const { user } = useAuth();
  const gymId = user?.gym_id || "";

  return (
    <DashboardLayout title="Gym Dashboard" navItems={navItems} activeTab={tab} onTabChange={setTab}>
      {tab === "dashboard" && <OverviewPanel gymId={gymId} />}
      {tab === "members" && <MembersPanel gymId={gymId} />}
      {tab === "attendance" && <AttendancePanel gymId={gymId} />}
      {tab === "staff" && <StaffPanel gymId={gymId} />}
      {tab === "plans" && <PlansPanel gymId={gymId} />}
      {tab === "diet" && <DietPlanPanel gymId={gymId} />}
      {tab === "workouts" && <WorkoutPlanPanel gymId={gymId} />}
      {tab === "notifications" && <NotificationsPanel gymId={gymId} />}
      {tab === "reports" && <ReportsPanel gymId={gymId} />}
      {tab === "ai" && <AIPanel />}
      {tab === "settings" && <GymSettingsPanel />}
    </DashboardLayout>
  );
};

function AIPanel() {
  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-bold">AI Assistant</h2>
      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-lg bg-primary/10 p-2.5"><Bot size={24} className="text-primary" /></div>
          <h3 className="font-display text-lg font-semibold">Gym AI Assistant</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Get AI-powered workout suggestions, diet tips, and gym management insights. Use the chat widget in the bottom-right corner.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="glass rounded-lg p-4 text-center">
            <Dumbbell size={20} className="mx-auto mb-2 text-primary" />
            <p className="text-xs font-medium">Workout Plans</p>
            <p className="text-xs text-muted-foreground mt-1">AI-generated workout routines</p>
          </div>
          <div className="glass rounded-lg p-4 text-center">
            <Apple size={20} className="mx-auto mb-2 text-primary" />
            <p className="text-xs font-medium">Diet Plans</p>
            <p className="text-xs text-muted-foreground mt-1">Personalized nutrition plans</p>
          </div>
          <div className="glass rounded-lg p-4 text-center">
            <TrendingUp size={20} className="mx-auto mb-2 text-primary" />
            <p className="text-xs font-medium">Insights</p>
            <p className="text-xs text-muted-foreground mt-1">Business growth suggestions</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function GymSettingsPanel() {
  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-bold">Gym Settings</h2>
      <div className="glass rounded-xl p-6 space-y-5">
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Gym Name</label>
          <input type="text" placeholder="Your Gym Name" className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Address</label>
          <input type="text" placeholder="Gym address" className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Phone</label>
          <input type="tel" placeholder="+91 XXXXXXXXXX" className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
        </div>
        <button className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          Save Settings
        </button>
      </div>
    </div>
  );
}

export default GymDashboard;
