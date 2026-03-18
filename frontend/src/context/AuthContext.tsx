import { createContext, useContext, useEffect, ReactNode } from "react";
import { useAuth as useClerkAuth, useUser, useClerk } from "@clerk/react";
import { setClerkGetToken } from "../clerk-store";

export interface User {
  id: string;
  role: string;
  email?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isDemoMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { isLoaded, isSignedIn, getToken } = useClerkAuth();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();

  // Register Clerk's getToken so Axios interceptors can attach Bearer tokens.
  useEffect(() => {
    setClerkGetToken(getToken);
  }, [getToken]);

  const user: User | null = clerkUser
    ? {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress,
        role: (clerkUser.publicMetadata?.role as string) ?? "USER",
      }
    : null;

  const handleLogout = async () => {
    await signOut();
  };

  // login is a no-op: Clerk handles authentication via its own <SignIn /> component.
  const handleLogin = async (
    _email: string,
    _password: string
  ): Promise<void> => {};

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: isSignedIn ?? false,
        loading: !isLoaded,
        login: handleLogin,
        logout: handleLogout,
        isDemoMode: false,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
