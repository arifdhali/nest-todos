import LoginClient from "./login-client";
import Link from "next/link";
import { Metadata } from "next";
import { createMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { FullScreenLoader } from "@/components/fullScreenLoader";
export const metadata: Metadata = createMetadata({
    title: "Login",
    description: "Manage your TaskFlow account.",
});

export default async function LoginPage() {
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
                <LoginClient />
            </Suspense>

            <div className="mt-6 text-center text-sm text-muted-foreground">
                {`Don't have an account? `}
                <Link
                    href="/register"
                    className="font-semibold text-violet-600 hover:underline"
                >
                    Create account
                </Link>
            </div>


        </div>
    )
}
