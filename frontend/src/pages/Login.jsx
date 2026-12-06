import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
    setErr("");
    setLoading(true);
    try {
      const { data } = await authApi.login({ email, password });
      login(data.access_token, data.user);
      navigate("/dashboard");
    } catch (e) {
      setErr(e.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-sahulat-50 p-4">
      <form
        onSubmit={submit}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-sm"
      >
        <h2 className="text-2xl font-bold text-sahulat-700 mb-6 text-center">
          Sign In
        </h2>
        {err && (
          <p className="text-red-600 text-sm mb-3 bg-red-50 border border-red-200 p-2 rounded">
            {err}
          </p>
        )}
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 mb-3 focus:outline-sahulat-500 focus:ring-2 focus:ring-sahulat-200"
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 mb-4 focus:outline-sahulat-500 focus:ring-2 focus:ring-sahulat-200"
        />
        <button
          disabled={loading}
          className="w-full bg-sahulat-600 text-white py-2 rounded-lg hover:bg-sahulat-700 disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign In"}
        </button>
        <p className="text-sm text-center mt-4 text-gray-600">
          No account?{" "}
          <Link to="/register" className="text-sahulat-700 hover:underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}