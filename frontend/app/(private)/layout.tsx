import Sidebar from "@/components/dashboard/sidebar";
import "@/app/globals.css";
import { ReactNode, Suspense } from "react";
import { FullScreenLoader } from "@/components/fullScreenLoader";
import getCurrentUser, { User } from "@/lib/get-current-user";
import { redirect } from "next/navigation";



export default async function DashboardLayout({ children }: { children: ReactNode }) {



    return (
        <Suspense fallback={<FullScreenLoader />}>
            <DashoboardFetching>
                {children}
            </DashoboardFetching>
        </Suspense>
    );
}

async function DashoboardFetching({ children }: { children: ReactNode }) {
    const user: User | null = await getCurrentUser();

    if (!user) {
        redirect("/login")
    }

    return <>
        <div className="min-h-screen bg-slate-50">
            <Sidebar />
            <main className="min-h-screen pl-64">
                {children}
            </main>
        </div>

    </>;
}