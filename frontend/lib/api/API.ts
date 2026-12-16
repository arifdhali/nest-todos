import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

interface RetryRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

const API = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_SERVER,
    withCredentials: true,
    timeout: 15000,
})

// let refreshPromise: Promise<void> | null = null;

// API.interceptors.response.use(function (response) {
//     return response;
// }, async (error: AxiosError) => {
//     const originalRequest = error.config as | RetryRequestConfig | undefined;
//     const status = error.response?.status;

//     if (!originalRequest ||
//         status !== 401 ||
//         originalRequest._retry || ["/auth/login", "/auth/register", "/auth/logout", "/auth/refresh"].includes(originalRequest.url)) {
//         return Promise.reject(error);
//     }
//     originalRequest._retry = true;

//     try {
//         if (!refreshPromise) {
//             refreshPromise = axios.post(`${process.env.NEXT_PUBLIC_API_SERVER}/auth/refresh`, {}, { withCredentials: true })
//                 .then(() => undefined)
//                 .finally(() => {
//                     refreshPromise = null;
//                 });
//         }

//         await refreshPromise;

//         return API(originalRequest);
//     } catch (refreshError) {
//         return Promise.reject(refreshError);
//     }


// })


export default API;