import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Sparkles } from "lucide-react";
import { authApi } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      const { data } = await authApi.login({ email, password });
      login(data.access_token, data.user);
      navigate("/dashboard");
    } catch (e) {
      setErr(e.response?.data?.detail || "Login failed. Check your credentials.");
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
            One app.<br />Every household service.
          </h2>
          <p className="text-emerald-100">
            Book plumbers, doctors, and more — all in one place, in any language.
          </p>
        </div>
        <p className="text-sm text-emerald-200">© {new Date().getFullYear()} Sahulat AI</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <h1 className="mb-2 text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mb-6 text-sm text-slate-500">Sign in to continue to Sahulat AI</p>
          {err && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{err}
            </div>
          )}
          <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="input mb-4" placeholder="you@example.com" />
          <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
            className="input mb-6" placeholder="••••••••" />
          <button disabled={loading} className="btn-primary w-full">
            {loading ? "Signing in…" : "Sign in"}
          </button>
          <p className="mt-4 text-center text-sm text-slate-600">
            No account? <Link to="/register" className="font-medium text-emerald-700 hover:underline">Create one</Link>
          </p>
        </form>
      </div>
    </div>
  );
}