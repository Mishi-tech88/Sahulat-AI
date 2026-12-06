import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    preferred_language: "en",
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const { data } = await authApi.register(form);
      login(data.access_token, data.user);
      navigate("/dashboard");
    } catch (e) {
      setErr(e.response?.data?.detail || "Registration failed");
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
          Create Account
        </h2>
        {err && (
          <p className="text-red-600 text-sm mb-3 bg-red-50 border border-red-200 p-2 rounded">
            {err}
          </p>
        )}
        <input
          placeholder="Full Name"
          required
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 mb-3 focus:outline-sahulat-500 focus:ring-2 focus:ring-sahulat-200"
        />
        <input
          type="email"
          placeholder="Email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 mb-3 focus:outline-sahulat-500 focus:ring-2 focus:ring-sahulat-200"
        />
        <input
          type="password"
          placeholder="Password (min 6)"
          required
          minLength={6}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 mb-3 focus:outline-sahulat-500 focus:ring-2 focus:ring-sahulat-200"
        />
        <select
          value={form.preferred_language}
          onChange={(e) => setForm({ ...form, preferred_language: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 mb-4 focus:outline-sahulat-500"
        >
          <option value="en">English</option>
          <option value="ur">اردو (Urdu)</option>
          <option value="roman_ur">Roman Urdu</option>
        </select>
        <button
          disabled={loading}
          className="w-full bg-sahulat-600 text-white py-2 rounded-lg hover:bg-sahulat-700 disabled:opacity-50"
        >
          {loading ? "Creating…" : "Register"}
        </button>
        <p className="text-sm text-center mt-4 text-gray-600">
          Have an account?{" "}
          <Link to="/login" className="text-sahulat-700 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}