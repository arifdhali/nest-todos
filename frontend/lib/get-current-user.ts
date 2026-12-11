import { cookies } from "next/headers";
import "server-only"
import API from "./api/API";

export type User = {
    id: string;
    first_name: string;
    preferences?: object;
    status: boolean;
} | boolean;

const getCurrentUser = async (): Promise<User | boolean> => {

    const cookieStore = await cookies();
    // console.log('test -- ', cookieStore)
    const cookiesHeader = cookieStore.get("access_token")?.value;

    try {
        const user = await API.get("/auth/me", {
            headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache',
                'Expires': '0',
                'Authorization': `Bearer ${cookiesHeader}`
            }
        })

        if (user.data.success) {

            const { data: user_info } = user.data;
            return user_info;
        }

        return false;
    } catch (err) {

        console.log('FROM AUTH/ME', err)
        throw err;
    }

}

export default getCurrentUser;