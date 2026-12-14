"use client"
import { useAuth } from '@/context/auth-context';
import { User } from '@/lib/get-current-user'
import { useEffect } from 'react';


const AuthUserSync = ({ user }: { user: User | null }) => {

    const { setUser } = useAuth();

    useEffect(() => {
        setUser(user)
    }, [user, setUser])
    return null;
}

export default AuthUserSync