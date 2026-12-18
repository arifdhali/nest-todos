"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    CheckSquare,
    Plus,
    Settings,
    LogOut,
    CheckCircle2,
    FolderKanban,
} from "lucide-react";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "../ui/button";
import { LogoutAPI } from "@/lib/api/Auth";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { AppSidebar } from "../app-sidebar";


export default function Sidebar() {
    const router = useRouter();
    const [logoutModal, setLogoutModal] = useState(false);
    const { setUser } = useAuth();

    const onConfirm = async () => {
        try {
            const response = await LogoutAPI();
            if (!response.success) {
                return;
            }
            setUser(null);
            setLogoutModal(false);
            router.replace("/login")

        } catch (err) {
            console.log(err)
        }
    }

    return (
        <>
            <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r bg-white px-5 py-6">


                <AppSidebar />

                {/* Bottom */}
                <div className="mt-auto space-y-2 border-t pt-5">
                    <Link
                        href="/dashboard/settings"
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-500 hover:bg-slate-50"
                    >
                        <Settings size={19} />
                        Settings
                    </Link>

                    <button onClick={() => setLogoutModal(true)} className={' px-4 py-3 text-sm text-red-500 hover:bg-red-50 flex gap-2 w-full cursor-pointer rounded-xl'}>
                        <LogOut size={19} />
                        Logout
                    </button>

                </div>
            </aside>
            <Dialog open={logoutModal} onOpenChange={setLogoutModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Are you absolutely sure?</DialogTitle>
                        <DialogDescription>
                            This action cannot be undone. This will permanently delete your account
                            and remove your data from our servers.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4 gap-2">
                        <DialogClose>
                            Close
                        </DialogClose>

                        <Button
                            variant="destructive"
                            onClick={onConfirm}
                        >
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}