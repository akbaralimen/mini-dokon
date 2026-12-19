import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, server, session, type AuthResult, type User } from './api';
import { clearToken, loadServerUrl, loadToken, saveToken } from './storage';

type AuthContextValue = {
  user: User | null;
  ready: boolean; // saqlangan token tekshirib bo‘lindimi
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Kim tizimga kirgani butun ilova uchun bitta joyda turadi
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // ready — saqlangan token tekshirib bo‘lingach true (shu vaqtgacha yuklanish ko‘rsatiladi)
  const [ready, setReady] = useState(false);

  // Ilova ochilganda: saqlangan token bo‘lsa, serverdan tekshiramiz
  useEffect(() => {
    session.onUnauthorized(() => {
      clearToken();
      setUser(null);
    });

    let alive = true;
    (async () => {
      // Avval server manzili: token aynan o‘sha serverda tekshiriladi
      server.setUrl(await loadServerUrl());
      const saved = await loadToken();
      if (saved) {
        session.setToken(saved);
        try {
          const { user: me } = await api.me();
          if (alive) setUser(me);
        } catch {
          /* token yaroqsiz (401 da api.ts o‘zi tozalaydi) yoki server o‘chiq — kirish ekrani chiqadi */
        }
      }
      if (alive) setReady(true);
    })();

    return () => {
      alive = false;
    };
  }, []);

  // Kirish/ro‘yxatdan o‘tish muvaffaqiyatli bo‘lsa: tokenni xotiraga va telefonga saqlaydi
  const start = useCallback(async (result: AuthResult) => {
    session.setToken(result.token);
    await saveToken(result.token);
    setUser(result.user);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      login: async (username, password) => start(await api.login(username, password)),
      register: async (username, password) => start(await api.register(username, password)),
      logout: async () => {
        session.setToken(null);
        await clearToken();
        setUser(null);
      },
    }),
    [user, ready, start],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth AuthProvider ichida ishlatilishi kerak');
  return ctx;
}
