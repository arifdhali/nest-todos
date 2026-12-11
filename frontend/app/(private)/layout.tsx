import Sidebar from "@/components/dashboard/sidebar";
import type { Metadata } from "next";
import "@/app/globals.css";
import { ReactNode, Suspense } from "react";
import { createMetadata } from "@/lib/seo";
import { TooltipProvider } from "@/components/ui/tooltip"
import getCurrentUser, { User } from "@/lib/get-current-user";
import { FullScreenLoader } from "@/components/fullScreenLoader";
import { redirect } from "next/navigation";
import { AuthProvider } from "@/context/auth-context";


export const metadata: Metadata = createMetadata({
    title: "Dashboard"
});

export default async function DashboardLayout({ children }: { children: ReactNode }) {
    const user: User = await getCurrentUser();

    if (!user) {
        redirect("/login")
    }
    return (
        <Suspense fallback={<FullScreenLoader />}>
            <AuthenticatedLayout>
                <AuthProvider initialUser={user}>
                    {children}
                </AuthProvider>
            </AuthenticatedLayout>
        </Suspense>
    );
}


function AuthenticatedLayout({ children }: { children: ReactNode }) {

    return (

        <div className="min-h-screen bg-slate-50">
            <Sidebar />
            <main className="min-h-screen pl-64">
                <TooltipProvider>
                    {children}
                </TooltipProvider>
            </main>
        </div>


    )

}

