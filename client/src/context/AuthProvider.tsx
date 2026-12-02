import { useEffect, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { AuthContext } from './AuthContext';
import { getCurrentUser } from '../api/authApi';
import type { User } from '../types/auth';

const TOKEN_KEY = 'token';

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps): ReactElement {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // on page load, check if the saved token is still valid
  useEffect(() => {
    const checkSession = async (): Promise<void> => {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
      } finally {
        setLoading(false);
      }
    };

    void checkSession();
  }, []);

  const login = (token: string, loggedInUser: User): void => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(loggedInUser);
  };

  const logout = (): void => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
