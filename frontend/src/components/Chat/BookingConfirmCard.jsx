import { CheckCircle2, AlertCircle } from "lucide-react";

export default function BookingConfirmCard({ booking }) {
  if (!booking) return null;

  if (booking.error) {
    return (
      <div className="mt-3 border border-red-200 bg-red-50 rounded-lg p-3 text-sm text-red-700 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold">Booking failed</p>
          <p>{booking.error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3 border border-sahulat-200 bg-sahulat-50 rounded-lg p-3 text-sm text-sahulat-800 flex items-start gap-2">
      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold">Booking confirmed</p>
        <p>Reference: <span className="font-mono">{booking.reference}</span></p>
        {booking.status && <p>Status: {booking.status}</p>}
      </div>
    </div>
  );
}