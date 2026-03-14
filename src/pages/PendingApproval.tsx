import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Clock, LogOut } from "lucide-react";

const PendingApproval = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="glass w-full max-w-md rounded-2xl p-8 text-center">
        <Clock size={56} className="mx-auto mb-4 text-primary" />
        <h2 className="font-display text-2xl font-bold mb-2">Account Pending</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Your account (<span className="font-medium text-foreground">{user?.email}</span>) is registered but hasn't been assigned a role yet. 
          An admin will review your account and assign the appropriate access level.
        </p>
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 mx-auto rounded-lg border border-border px-6 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
};

export default PendingApproval;
