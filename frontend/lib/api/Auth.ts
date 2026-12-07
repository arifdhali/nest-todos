import { RegisterValues } from "../validation/register.schema";
import API from "./API"
const URL = {
    login: "/auth/login",
    register: "auth/register",
    forgot_password: "/forgot-password"
}
export const LoginApi = async (data: any) => {

    try {
        let response = await API.post(URL.login, data);

        return response.data;

    } catch (err) {

    }

}
export const RegisterApi = async (data: RegisterValues) => {
    try {

        let res = await API.post(URL.register, data);
        console.log(res)

    } catch (err) {
        throw err;
    }
}