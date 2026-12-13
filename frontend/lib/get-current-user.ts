import "server-only"
import { cookies } from "next/headers";
import API from "./api/API";
import { cache } from "react";
import axios from "axios";

export type User = {
    id: string;
    first_name: string;
    preferences?: object;
    status: boolean;
} | boolean;

const getCurrentUser = cache(async (): Promise<User | null> => {

    const cookieStore = await cookies();
    // console.log('test -- ', cookieStore)
    const cookiesHeader = cookieStore.get("access_token")?.value;
    try {
        const user = await API.get("/auth/me", {
            headers: {
                'Authorization': `Bearer ${cookiesHeader}`
            }
        })

        if (user?.data.success) {

            const { data: user_info } = user.data;
            return user_info;
        }

        return false;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            return null;
        }
        console.log('FROM AUTH/ME', error)
        throw error;
    }

})

export default getCurrentUser;