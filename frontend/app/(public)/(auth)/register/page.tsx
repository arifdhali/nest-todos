import { createMetadata } from "@/lib/seo";
import RegisterClient from "./register-client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";
import { FullScreenLoader } from "@/components/fullScreenLoader";


export const metadata = createMetadata({
    title: "Register",
    description: "Create your TaskFlow account.",
    path: "/register",
    noIndex: true,
});
export default function Register() {
    return (
        <div className="max-w-100  w-full mx-auto border border-gray-200 p-8 rounded-lg bg-white">
            <div className="mb-8 text-center">


                <h1 className="text-2xl font-bold tracking-tight">
                    Welcome back
                </h1>

                <p className="text-sm text-muted-foreground">
                    Sign in to continue managing your tasks.
                </p>
            </div>



            <Suspense fallback={<FullScreenLoader />}>
                <RegisterClient />
            </Suspense>

            <div className="mt-6 text-center text-sm text-muted-foreground">
                {`Already have an account? `}
                <Link
                    href="/login"
                    className="font-semibold text-violet-600 hover:underline"
                >
                    Login
                </Link>
            </div>


        </div>

    )

}