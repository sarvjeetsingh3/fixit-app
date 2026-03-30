import { createContext, useContext, useState, useEffect } from "react";
import { login as loginAPI, register as registerAPI } from "./api";
import axios from "axios";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem("fixit_user");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Just use stored user directly - don't call getMe which can fail
        setUser(parsed);
      } catch {
        sessionStorage.removeItem("fixit_user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await loginAPI({ email, password });
    sessionStorage.setItem("fixit_user", JSON.stringify(res.data));
    setUser(res.data);
    return res.data;
  };

  const register = async (name, email, password, role, adminCode) => {
    const res = await registerAPI({ name, email, password, role, adminCode });
    sessionStorage.setItem("fixit_user", JSON.stringify(res.data));
    setUser(res.data);
    return res.data;
  };

  const logout = () => {
    sessionStorage.removeItem("fixit_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);