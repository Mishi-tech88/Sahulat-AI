import { useEffect, useState } from "react";
import { LifeBuoy } from "lucide-react";
import { supportApi } from "../api/client";
import Skeleton from "../components/Skeleton.jsx";
import { toast } from "../components/Toast.jsx";

const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "payment", label: "Payment dispute" },
  { value: "refund", label: "Refund dispute" },
  { value: "safety", label: "Safety concern" },
  { value: "provider", label: "Provider misconduct" },
];

export default function Support() {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ category: "general", description: "" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = () => supportApi.list().then((r) => setTickets(r.data)).catch(() => {}).finally(() => setLoading(false));
  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await supportApi.create(form);
      toast("Ticket submitted");
      setForm({ category: "general", description: "" });
      load();
    } catch { toast("Failed to submit ticket", "error"); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-slate-900">Support</h1>
          <p className="text-sm text-slate-500">Need help? We're here 9am–9pm.</p>
        </div>
        <form onSubmit={submit} className="card p-5">
          <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input mb-4">
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <label className="mb-1 block text-sm font-medium text-slate-700">Describe the issue</label>
          <textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={5} className="input mb-4" placeholder="Tell us what happened…" />
          <button disabled={submitting} className="btn-primary w-full">
            {submitting ? "Submitting…" : "Submit ticket"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Your tickets</h2>
        {loading ? <Skeleton className="h-40" /> : tickets.length === 0 ? (
          <div className="card p-10 text-center">
            <LifeBuoy className="mx-auto mb-3 h-10 w-10 text-slate-400" />
            <p className="font-medium text-slate-900">No tickets yet</p>
            <p className="text-sm text-slate-500">Your support history will appear here.</p>
          </div>
        ) : (
          <div className="card divide-y divide-slate-100">
            {tickets.map((t) => (
              <div key={t.id} className="p-4">
                <div className="mb-1 flex items-center justify-between">
                  <p className="font-medium capitalize text-slate-900">{t.category}</p>
                  <span className={`badge-${t.status === "resolved" ? "green" : t.status === "escalated" ? "red" : "yellow"}`}>
                    {t.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{new Date(t.created_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}