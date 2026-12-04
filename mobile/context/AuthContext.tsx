import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";
import { storage } from "../services/storage";

type User = {
  id: string;
  name: string;
  email: string;
  points: number;
  createdAt?: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updatePoints: (points: number) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(async () => {
    setUser(null);
    const cleanup = await Promise.allSettled([
      storage.deleteItem("token"),
      storage.deleteItem("user"),
    ]);
    cleanup.forEach((result) => {
      if (result.status === "rejected") {
        console.warn("Could not clear a saved session value:", result.reason);
      }
    });
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await storage.getItem("token");
        const savedUser = await storage.getItem("user");

        if (token && savedUser) {
          setUser(JSON.parse(savedUser));
          try {
            const response = await api.get("/auth/me");
            if (response.data?.user) {
              setUser(response.data.user);
              await storage.setItem("user", JSON.stringify(response.data.user));
            }
          } catch (verifyError: any) {
            if (verifyError?.response?.status === 401) {
              await clearSession();
            }
          }
        }
      } catch (error) {
        console.log("Session restore failed:", error);
        await clearSession();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [clearSession]);

  const saveSession = async (data: any) => {
    await storage.setItem("token", data.token);
    await storage.setItem("user", JSON.stringify(data.user));

    setUser(data.user);
  };

  const login = async (email: string, password: string) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    await saveSession(response.data);
  };

  const signup = async (
    name: string,
    email: string,
    password: string
  ) => {
    const response = await api.post("/auth/signup", {
      name,
      email,
      password,
    });

    await saveSession(response.data);
  };

  const logout = useCallback(async () => {
    await clearSession();
  }, [clearSession]);

  useEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const status = error?.response?.status;
        const url = String(error?.config?.url || "");
        const isAuthAttempt =
          url.includes("/auth/login") || url.includes("/auth/signup");

        if (status === 401 && !isAuthAttempt) {
          await clearSession();
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptorId);
    };
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get("/auth/me");
      if (response.data?.user) {
        setUser(response.data.user);
        await storage.setItem("user", JSON.stringify(response.data.user));
      }
    } catch (error: any) {
      if (error?.response?.status === 401) {
        await clearSession();
      }
    }
  }, [clearSession]);

  const updatePoints = useCallback((points: number) => {
    setUser((prev) => {
      if (!prev || prev.points === points) return prev;
      const updated = { ...prev, points };
      storage.setItem("user", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, logout, refreshUser, updatePoints }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
