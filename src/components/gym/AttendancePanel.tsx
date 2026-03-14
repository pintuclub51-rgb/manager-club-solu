import { useState, useEffect } from "react";
import { CalendarCheck, QrCode, Loader2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useApiList, useApiMutation } from "@/hooks/useSupabaseData";

export default function AttendancePanel({ gymId }: { gymId: string }) {
  const { data: members, refresh: refreshMembers } = useApiList<Record<string, unknown>>("members", { gym_id: gymId });
  const { data: todayAttendance, refresh: refreshAttendance } = useApiList<Record<string, unknown>>("attendance", { gym_id: gymId, date: new Date().toISOString().slice(0, 10) });
  const { create, loading: marking } = useApiMutation("attendance");
  const [marked, setMarked] = useState<string[]>([]);
  const [showQR, setShowQR] = useState<string | null>(null);
  const [scanInput, setScanInput] = useState("");
  const [mode, setMode] = useState<"manual" | "qr">("manual");

  useEffect(() => { refreshMembers(); refreshAttendance(); }, [gymId]);

  // Track already checked-in members from DB
  const alreadyCheckedIn = todayAttendance.map((a) => String(a.member_id));

  const markAttendance = async (memberId: string) => {
    if (alreadyCheckedIn.includes(memberId) || marked.includes(memberId)) return;
    await create({ member_id: memberId, gym_id: gymId });
    setMarked((prev) => [...prev, memberId]);
  };

  const handleQrScan = async () => {
    const memberId = scanInput.trim();
    if (!memberId) return;
    const member = members.find((m) => String(m.id) === memberId);
    if (member) {
      await markAttendance(memberId);
      setScanInput("");
    }
  };

  const isPresent = (id: string) => alreadyCheckedIn.includes(id) || marked.includes(id);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-xl font-bold">
          Attendance — {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setMode("manual")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${mode === "manual" ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"}`}
          >
            Manual
          </button>
          <button
            onClick={() => setMode("qr")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${mode === "qr" ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"}`}
          >
            <QrCode size={16} /> QR Mode
          </button>
        </div>
      </div>

      {/* QR Scan Input */}
      {mode === "qr" && (
        <div className="glass rounded-xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <QrCode size={18} className="text-primary" />
            <h3 className="font-display text-base font-semibold">QR Scan Check-in</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-3">Scan member QR code or paste member ID below:</p>
          <div className="flex gap-2">
            <input
              placeholder="Member ID from QR scan…"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleQrScan()}
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button onClick={handleQrScan} disabled={marking || !scanInput.trim()} className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
              {marking ? "Marking…" : "Check In"}
            </button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <div className="glass rounded-xl p-4 text-center">
          <p className="text-sm text-muted-foreground">Total Members</p>
          <p className="font-display text-2xl font-bold">{members.length}</p>
        </div>
        <div className="glass rounded-xl p-4 text-center">
          <p className="text-sm text-muted-foreground">Present Today</p>
          <p className="font-display text-2xl font-bold text-primary">{alreadyCheckedIn.length + marked.length}</p>
        </div>
        <div className="glass rounded-xl p-4 text-center">
          <p className="text-sm text-muted-foreground">Absent</p>
          <p className="font-display text-2xl font-bold text-destructive">{Math.max(0, members.length - alreadyCheckedIn.length - marked.length)}</p>
        </div>
      </div>

      {/* QR Code Modal */}
      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowQR(null)}>
          <div className="glass rounded-2xl p-8 text-center max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-lg font-bold mb-4">Member QR Code</h3>
            <div className="bg-white rounded-xl p-4 inline-block mb-4">
              <QRCodeSVG value={showQR} size={200} />
            </div>
            <p className="text-xs text-muted-foreground mb-4 break-all">ID: {showQR}</p>
            <button onClick={() => setShowQR(null)} className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground">Close</button>
          </div>
        </div>
      )}

      {/* Members List */}
      {members.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <CalendarCheck size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Add members first to mark attendance.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => {
            const id = String(m.id);
            const present = isPresent(id);
            return (
              <div key={id} className="glass rounded-xl p-4 flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{String(m.name || "—")}</p>
                  <p className="text-xs text-muted-foreground">{String(m.phone || "")}</p>
                </div>
                <div className="flex items-center gap-2 ml-2">
                  <button onClick={() => setShowQR(id)} className="text-muted-foreground hover:text-primary transition-colors" title="Show QR">
                    <QrCode size={16} />
                  </button>
                  <button
                    onClick={() => markAttendance(id)}
                    disabled={present || marking}
                    className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${present ? "bg-primary/20 text-primary cursor-default" : "bg-primary text-primary-foreground hover:opacity-90"}`}
                  >
                    {present ? "✓ Present" : "Mark"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
