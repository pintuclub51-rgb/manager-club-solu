import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Admin from "./pages/Admin";
import GymDashboard from "./pages/GymDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import MemberDashboard from "./pages/MemberDashboard";
import PendingApproval from "./pages/PendingApproval";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />

            {/* Pending users */}
            <Route path="/pending" element={<ProtectedRoute><PendingApproval /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/app/admin-dashboard" element={<ProtectedRoute allowedRoles={["admin", "super_admin"]}><Admin /></ProtectedRoute>} />
            <Route path="/app/admin-dashboard/*" element={<ProtectedRoute allowedRoles={["admin", "super_admin"]}><Admin /></ProtectedRoute>} />

            {/* Gym Owner */}
            <Route path="/app/owner-dashboard" element={<ProtectedRoute allowedRoles={["gym_owner"]}><GymDashboard /></ProtectedRoute>} />
            <Route path="/app/owner-dashboard/*" element={<ProtectedRoute allowedRoles={["gym_owner"]}><GymDashboard /></ProtectedRoute>} />

            {/* Staff */}
            <Route path="/app/staff-dashboard" element={<ProtectedRoute allowedRoles={["staff"]}><StaffDashboard /></ProtectedRoute>} />
            <Route path="/app/staff-dashboard/*" element={<ProtectedRoute allowedRoles={["staff"]}><StaffDashboard /></ProtectedRoute>} />

            {/* Member */}
            <Route path="/app/member-dashboard" element={<ProtectedRoute allowedRoles={["member"]}><MemberDashboard /></ProtectedRoute>} />
            <Route path="/app/member-dashboard/*" element={<ProtectedRoute allowedRoles={["member"]}><MemberDashboard /></ProtectedRoute>} />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
