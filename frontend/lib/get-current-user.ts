import "server-only"
import { cookies } from "next/headers";
import API from "./api/API";
import { cache } from "react";
import axios from "axios";

export type User = {
    id: string;
    first_name: string;
    preferences?: object;
    role: string;
    status: boolean;
};

const getCurrentUser = cache(async (): Promise<User | null> => {

    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token")?.value;
    if (!accessToken) {
        return null;
    }

    try {
        const user = await API.get("/auth/me", {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        })

        if (user?.data.success) {
            const { data: user_info } = user.data;
            return user_info;
        }

        return null;

    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            return null;
        }
        console.log('FROM AUTH/ME', error)
        console.error("GET CURRENT USER ERROR:", error);
        throw error;
    }

})

export default getCurrentUser;