import { LoginValues } from "../validation/login.schema";
import { RegisterValues } from "../validation/register.schema";
import API from "./API"
const URL = {
    login: "/auth/login",
    register: "auth/register",
    forgot_password: "/forgot-password",
    logout: "/auth/logout"
}
export const LoginApi = async (data: LoginValues) => {

    const response = await API.post(URL.login, data);

    return response.data;

}
export const RegisterApi = async (data: RegisterValues) => {

    const res = await API.post(URL.register, data);
    return res.data

}

export const LogoutAPI = async () => {
    const res = await API.get(URL.logout);
    return res.data;
}