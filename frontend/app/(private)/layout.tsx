import Sidebar from "@/components/dashboard/sidebar";
import "@/app/globals.css";
import { ReactNode, Suspense } from "react";
import { FullScreenLoader } from "@/components/fullScreenLoader";
import getCurrentUser, { User } from "@/lib/get-current-user";
import { redirect } from "next/navigation";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";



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
        <SidebarProvider>
            <AppSidebar />
            <main className="w-full">
                <SidebarTrigger />
                {children}
            </main>
        </SidebarProvider></>;
}