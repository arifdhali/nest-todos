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

        <div className="max-w-120 mx-auto">
            <div className="mb-8 text-center">


                <h1 className="text-3xl font-bold tracking-tight">
                    Welcome back
                </h1>

                <p className="mt-2 text-sm text-muted-foreground">
                    Sign in to continue managing your tasks.
                </p>
            </div>

            <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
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

            <p className="mt-6 text-center text-xs text-muted-foreground">
                By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
        </div>
    )
}
