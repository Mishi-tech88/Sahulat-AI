import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ToastHost from "./components/Toast.jsx";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Concierge from "./pages/Concierge.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import Wallet from "./pages/Wallet.jsx";
import Support from "./pages/Support.jsx";
import Profile from "./pages/Profile.jsx";

function Wrapped({ children }) {
  return <ProtectedRoute><Layout>{children}</Layout></ProtectedRoute>;
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Wrapped><Dashboard /></Wrapped>} />
        <Route path="/concierge" element={<Wrapped><Concierge /></Wrapped>} />
        <Route path="/bookings" element={<Wrapped><MyBookings /></Wrapped>} />
        <Route path="/wallet" element={<Wrapped><Wallet /></Wrapped>} />
        <Route path="/support" element={<Wrapped><Support /></Wrapped>} />
        <Route path="/profile" element={<Wrapped><Profile /></Wrapped>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastHost />
    </>
  );
}