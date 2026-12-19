import { FullScreenLoader } from "@/components/fullScreenLoader";
import getCurrentUser from "@/lib/get-current-user";
import { redirect } from "next/navigation";
import { ReactNode, Suspense } from "react";

export default async function AuthLayout({ children }: { children: ReactNode }) {

    return (
        <Suspense fallback={<FullScreenLoader />}>
            <AuthLayoutRedirction>
                {children}
            </AuthLayoutRedirction>
        </Suspense>
    )
}

async function AuthLayoutRedirction({ children }: { children: ReactNode }) {
    const user = await getCurrentUser();
    if (user) {
        redirect("/dashboard");
    }
    return (
        <div id="auth" className="flex  items-center h-[inherit]">
            {children}
        </div>
    )
}



