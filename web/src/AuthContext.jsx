import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, session } from './api';

// Kim tizimga kirgani butun ilova uchun bitta joyda turadi
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // user — kirgan foydalanuvchi (null bo‘lsa — hech kim kirmagan)
  const [user, setUser] = useState(null);
  // Token bo‘lmasa tekshiradigan narsa yo‘q — darrov tayyor; bo‘lsa serverdan so‘raymiz
  const [ready, setReady] = useState(() => !session.getToken());

  useEffect(() => {
    // Server «token eskirgan» (401) desa — foydalanuvchini tizimdan chiqaramiz
    session.onUnauthorized(() => setUser(null));
    if (!session.getToken()) return;
    api
      .me()
      .then((r) => setUser(r.user))
      .catch(() => {
        /* token yaroqsiz (api.js uni o‘zi o‘chiradi) yoki server o‘chiq — kirish sahifasi chiqadi */
      })
      .finally(() => setReady(true));
  }, []);

  // Kirish/ro‘yxatdan o‘tish muvaffaqiyatli bo‘lsa: tokenni saqlaymiz va foydalanuvchini eslab qolamiz
  const start = useCallback((result) => {
    session.setToken(result.token);
    setUser(result.user);
    return result.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      login: async (username, password) => start(await api.login(username, password)),
      register: async (username, password) => start(await api.register(username, password)),
      logout: () => {
        session.setToken(null);
        setUser(null);
      },
    }),
    [user, ready, start],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
