import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem("sahulat_token");
    const u = localStorage.getItem("sahulat_user");
    if (t && u) {
      try {
        setToken(t);
        setUser(JSON.parse(u));
      } catch {
        localStorage.removeItem("sahulat_token");
        localStorage.removeItem("sahulat_user");
      }
    }
    setLoading(false);
  }, []);

  const login = (tok, usr) => {
    localStorage.setItem("sahulat_token", tok);
    localStorage.setItem("sahulat_user", JSON.stringify(usr));
    setToken(tok);
    setUser(usr);
  };

  const logout = () => {
    localStorage.removeItem("sahulat_token");
    localStorage.removeItem("sahulat_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);