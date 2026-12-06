import { useEffect, useState } from "react";
import { supportApi } from "../api/client";

export default function Support() {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ category: "general", description: "" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () =>
    supportApi
      .list()
      .then((r) => setTickets(r.data))
      .catch(() => {});

  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      await supportApi.create(form);
      setMsg("Ticket created ✅");
      setForm({ category: "general", description: "" });
      load();
    } catch {
      setMsg("Failed to create ticket");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-sahulat-800 mb-6">Support</h2>

      <form
        onSubmit={submit}
        className="bg-white p-4 rounded-xl shadow-sm border mb-6"
      >
        <label className="block text-sm font-medium mb-1">Category</label>
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 mb-3"
        >
          <option value="general">General</option>
          <option value="payment">Payment dispute</option>
          <option value="refund">Refund dispute</option>
          <option value="safety">Safety concern</option>
          <option value="provider">Provider misconduct</option>
        </select>
        <label className="block text-sm font-medium mb-1">Describe the issue</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Tell us what happened…"
          rows={4}
          required
          className="w-full border rounded-lg px-3 py-2 mb-3"
        />
        <button
          disabled={loading}
          className="bg-sahulat-600 text-white px-4 py-2 rounded-lg hover:bg-sahulat-700 disabled:opacity-50"
        >
          {loading ? "Submitting…" : "Submit"}
        </button>
        {msg && <p className="text-sm mt-2 text-sahulat-700">{msg}</p>}
      </form>

      <h3 className="text-lg font-semibold mb-3">Your Tickets</h3>
      {tickets.length === 0 ? (
        <p className="text-gray-500">No tickets yet.</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border divide-y">
          {tickets.map((t) => (
            <div key={t.id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium capitalize">{t.category}</p>
                <p className="text-xs text-gray-500">
                  {new Date(t.created_at).toLocaleString()}
                </p>
              </div>
              <span className="text-sm px-2 py-1 rounded bg-sahulat-50 text-sahulat-700 capitalize">
                {t.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}