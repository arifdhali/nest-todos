import "@/app/globals.css";
import { ReactNode, Suspense } from "react";
import { FullScreenLoader } from "@/components/fullScreenLoader";
import getCurrentUser, { User } from "@/lib/get-current-user";
import { redirect } from "next/navigation";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import AuthUserSync from "@/components/shared/AuthUserSync";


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
    console.log('------- Dashboard', user)
    if (!user) {
        redirect("/login")
    }

    return <>
        <SidebarProvider>
            <AuthUserSync user={user} />
            <AppSidebar role={user.role} />
            <main className="w-full">
                <SidebarTrigger />
                {children}
            </main>
        </SidebarProvider></>;
}