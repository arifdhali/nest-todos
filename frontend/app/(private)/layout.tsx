import Sidebar from "@/components/dashboard/sidebar";
import "@/app/globals.css";
import { ReactNode, Suspense } from "react";
import getCurrentUser, { User } from "@/lib/get-current-user";
import { FullScreenLoader } from "@/components/fullScreenLoader";
import { redirect } from "next/navigation";
import { AuthProvider } from "@/context/auth-context";


export default function DashboardLayout({ children }: { children: ReactNode }) {

    return (
        <Suspense fallback={<FullScreenLoader />}>
            <AuthenticatedLayout>
                {children}
            </AuthenticatedLayout>
        </Suspense>
    );
}


async function AuthenticatedLayout({ children }: { children: ReactNode }) {

    const user: User = await getCurrentUser();

    if (!user) {
        redirect("/login")
    }

    return (
        <AuthProvider initialUser={user}>
            <div className="min-h-screen bg-slate-50">
                <Sidebar />
                <main className="min-h-screen pl-64">
                    {children}
                </main>
            </div>
        </AuthProvider>
    )

}

