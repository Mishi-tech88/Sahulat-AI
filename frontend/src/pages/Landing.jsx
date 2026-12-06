import { Link } from "react-router-dom";
import { Sparkles, Calendar, Wallet } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sahulat-50 to-white">
      <header className="max-w-6xl mx-auto px-4 py-5 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-sahulat-700">Sahulat AI</h1>
        <div className="flex gap-2">
          <Link to="/login" className="px-4 py-2 text-sahulat-700 hover:underline">
            Login
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 bg-sahulat-600 text-white rounded-lg hover:bg-sahulat-700"
          >
            Sign Up
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-16 text-center">
        <h2 className="text-4xl sm:text-5xl font-bold text-sahulat-800 mb-4">
          Your Household, Simplified
        </h2>
        <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
          Book plumbers, electricians, doctors, and other services in one place  with an AI
          concierge that speaks English, Urdu, and Roman Urdu.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 mb-12">
          {[
            { icon: Sparkles, t: "AI Concierge", d: "Chat in 3 languages" },
            { icon: Calendar, t: "Instant Booking", d: "Verified providers" },
            { icon: Wallet, t: "Sahulat Wallet", d: "Simulated payments" },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="bg-white rounded-xl p-6 shadow-sm border">
              <Icon className="w-8 h-8 text-sahulat-600 mx-auto mb-2" />
              <h3 className="font-semibold">{t}</h3>
              <p className="text-sm text-gray-500">{d}</p>
            </div>
          ))}
        </div>

        <Link
          to="/register"
          className="inline-block px-6 py-3 bg-sahulat-600 text-white rounded-lg font-medium hover:bg-sahulat-700"
        >
          Get Started →
        </Link>
      </main>
    </div>
  );
}