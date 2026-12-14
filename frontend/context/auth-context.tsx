"use client"

import { User } from "@/lib/get-current-user";
import { createContext, ReactNode, useContext, useState } from "react";


type AuthContextType = {
    user: User | null;
    setUser: (user: User | null) => void;
    theme: string;
    setTheme: (preferences: string) => void;
    isAuthenticated: boolean;
};


const AuthContext = createContext<AuthContextType | null>(null)


export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>();
    const [theme, setTheme] = useState('dark');
    return (
        <AuthContext.Provider value={{ isAuthenticated: !!user, user: user as User, setUser, theme, setTheme }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be inside AuthProvider");
    }
    return context;
}