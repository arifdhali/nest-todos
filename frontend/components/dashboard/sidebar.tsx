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
} from "lucide-react";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "../ui/button";
import { LogoutAPI } from "@/lib/api/Auth";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
const menuItems = [
    {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        title: "My Tasks",
        href: "/todos",
        icon: CheckSquare,
    },
    {
        title: "Add Task",
        href: "/todos/new",
        icon: Plus,
    },
];

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [logoutModal, setLogoutModal] = useState(false);
    const { setUser } = useAuth();

    const onConfirm = async () => {
        try {
            let logoutResponse = await LogoutAPI();
            if (logoutResponse.success) {
                setUser(null);
                setLogoutModal(false);
                router.replace("/login")
            }
        } catch (err) {
            console.log(err)
            router.replace("/login")
        } finally {
            setLogoutModal(false);
        }
    }

    return (
        <>
            <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r bg-white px-5 py-6">

                {/* Logo */}
                <Link href="/" className="mb-10 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
                        <CheckCircle2 size={22} />
                    </div>

                    <span className="text-xl font-bold tracking-tight">
                        TaskFlow
                    </span>
                </Link>

                {/* Navigation */}
                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Workspace
                </div>

                <nav className="space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        const active =
                            pathname === item.href ||
                            (item.href === "/dashboard/todos" &&
                                pathname.startsWith("/dashboard/todos"));

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${active
                                    ? "bg-violet-50 text-violet-700"
                                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                    }`}
                            >
                                <Icon size={19} />
                                {item.title}
                            </Link>
                        );
                    })}
                </nav>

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