import { createContext, useContext, useState, ReactNode } from 'react';

type MockUser = {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'CurriculumCommittee' | 'DepartmentChair' | 'Registrar';
};

type AuthContextType = {
  user: MockUser | null;
  loading: boolean;
  signIn: (role: MockUser['role']) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<MockUser | null>(null);
  const [loading] = useState(false);

  const signIn = (role: MockUser['role']) => {
    setUser({
      id: `mock-${role}-1`,
      email: `${role}@example.com`,
      name: 'DAVID JAMES IGNACIO',
      role: role
    });
  };

  const signOut = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
