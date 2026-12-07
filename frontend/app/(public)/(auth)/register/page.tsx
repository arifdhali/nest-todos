import { createMetadata } from "@/lib/seo";
import RegisterClient from "./register-client";


export const metadata = createMetadata({
    title: "Register",
    description: "Create your TaskFlow account.",
    path: "/register",
    noIndex: true,
});
export default function Register() {
    return <RegisterClient />
}