import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setTokens: (access: string | null, refresh: string | null) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [accessToken, setAccess] = useState<string | null>(() => localStorage.getItem('accessToken'));
  const [refreshToken, setRefresh] = useState<string | null>(() => localStorage.getItem('refreshToken'));

  const setTokens = useCallback((access: string | null, refresh: string | null) => {
    setAccess(access);
    setRefresh(refresh);
    if (access) localStorage.setItem('accessToken', access);
    else localStorage.removeItem('accessToken');
    if (refresh) localStorage.setItem('refreshToken', refresh);
    else localStorage.removeItem('refreshToken');
  }, []);

  const logout = useCallback(() => {
    setTokens(null, null);
  }, [setTokens]);

  const value = useMemo(
    () => ({
      accessToken,
      refreshToken,
      isAuthenticated: Boolean(accessToken),
      setTokens,
      logout,
    }),
    [accessToken, refreshToken, setTokens, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('AuthProvider missing');
  return ctx;
}
