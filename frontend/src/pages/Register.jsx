import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Sparkles } from "lucide-react";
import { authApi } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const [form, setForm] = useState({ email: "", password: "", full_name: "", preferred_language: "en" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      const { data } = await authApi.register(form);
      login(data.access_token, data.user);
      navigate("/dashboard");
    } catch (e) {
      const d = e.response?.data?.detail;
      setErr(typeof d === "string" ? d : Array.isArray(d) ? d[0]?.msg : "Registration failed. Check that the backend is running.");
    } finally { setLoading(false); }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-emerald-700 p-10 text-white lg:flex">
        <Link to="/" className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          <span className="font-bold">Sahulat AI</span>
        </Link>
        <div>
          <h2 className="mb-4 text-4xl font-bold leading-tight">
            Join thousands<br />of households.
          </h2>
          <p className="text-emerald-100">Free to start. No credit card required.</p>
        </div>
        <p className="text-sm text-emerald-200">© {new Date().getFullYear()} Sahulat AI</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <h1 className="mb-2 text-2xl font-bold text-slate-900">Create account</h1>
          <p className="mb-6 text-sm text-slate-500">Get started in seconds</p>
          {err && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{err}
            </div>
          )}
          <label className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
          <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="input mb-3" placeholder="Ali Khan" />
          <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input mb-3" placeholder="you@example.com" />
          <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
          <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input mb-3" placeholder="Minimum 6 characters" />
          <label className="mb-1 block text-sm font-medium text-slate-700">Preferred language</label>
          <select value={form.preferred_language} onChange={(e) => setForm({ ...form, preferred_language: e.target.value })}
            className="input mb-6">
            <option value="en">English</option>
            <option value="ur">اردو</option>
            <option value="roman_ur">Roman Urdu</option>
          </select>
          <button disabled={loading} className="btn-primary w-full">
            {loading ? "Creating account…" : "Create account"}
          </button>
          <p className="mt-4 text-center text-sm text-slate-600">
            Already have one? <Link to="/login" className="font-medium text-emerald-700 hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}