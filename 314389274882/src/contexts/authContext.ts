import { createContext } from "react";
import { User, UserRole } from "@/types/agriculture";

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (username: string, password: string, role?: UserRole) => boolean;
  register: (username: string, password: string, role: UserRole, name: string) => boolean;
  logout: () => void;
  setUser: (user: User | null) => void;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  login: () => false,
  register: () => false,
  logout: () => {},
  setUser: () => {},
});