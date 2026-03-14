import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle, Copy, X, Smartphone } from "lucide-react";

const UPI_ID = "9719408937@ptyes";
const UPI_NAME = "SoluGrow";

interface UpiPaymentDialogProps {
  open: boolean;
  onClose: () => void;
  planName: string;
  amount: number;
  memberName?: string;
  onPaymentDone?: () => void;
}

export default function UpiPaymentDialog({ open, onClose, planName, amount, memberName, onPaymentDone }: UpiPaymentDialogProps) {
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  if (!open) return null;

  const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${amount}&cu=INR&tn=${encodeURIComponent(`${planName}${memberName ? ` - ${memberName}` : ""}`)}`;

  const copyUpi = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirm = () => {
    setConfirmed(true);
    onPaymentDone?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="relative w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors">
          <X size={20} />
        </button>

        {confirmed ? (
          <div className="text-center py-6">
            <CheckCircle size={56} className="mx-auto mb-4 text-green-500" />
            <h3 className="font-display text-xl font-bold mb-2">Payment Noted!</h3>
            <p className="text-sm text-muted-foreground">₹{amount} for {planName}</p>
            <p className="text-xs text-muted-foreground mt-2">Admin will verify & activate your plan.</p>
            <button onClick={onClose} className="mt-6 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              Done
            </button>
          </div>
        ) : (
          <>
            <h3 className="font-display text-lg font-bold text-center mb-1">Pay via UPI</h3>
            <p className="text-center text-sm text-muted-foreground mb-4">
              <span className="font-semibold text-foreground">{planName}</span> — ₹{amount}
            </p>

            {/* QR Code */}
            <div className="flex justify-center mb-4">
              <div className="rounded-xl bg-white p-3">
                <QRCodeSVG value={upiUrl} size={180} level="H" includeMargin={false} />
              </div>
            </div>

            {/* UPI ID */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="text-sm font-mono text-muted-foreground">{UPI_ID}</span>
              <button onClick={copyUpi} className="text-primary hover:text-primary/80 transition-colors">
                {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
              </button>
            </div>

            {/* Pay Now Button (mobile deep link) */}
            <a
              href={upiUrl}
              className="flex items-center justify-center gap-2 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity mb-3"
            >
              <Smartphone size={18} /> Open UPI App & Pay ₹{amount}
            </a>

            <p className="text-xs text-center text-muted-foreground mb-4">
              Scan QR या UPI App से pay करें, फिर नीचे confirm करें
            </p>

            <button
              onClick={handleConfirm}
              className="w-full rounded-lg border-2 border-green-500 text-green-600 px-4 py-2.5 text-sm font-semibold hover:bg-green-500/10 transition-colors"
            >
              ✅ मैंने Payment कर दी है
            </button>
          </>
        )}
      </div>
    </div>
  );
}
