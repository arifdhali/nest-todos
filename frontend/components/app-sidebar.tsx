"use client";

import { useState } from "react";

import {
    LayoutDashboard,
    CheckSquare,
    FolderKanban,
    ChevronRight,
    type LucideIcon,
    Settings,
    LogOut,
} from "lucide-react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarMenuSub,
    SidebarMenuSubItem,
    SidebarMenuSubButton,
    SidebarFooter,
} from "@/components/ui/sidebar";

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { MenuItem } from "@base-ui/react";
import { Button } from "./ui/button";
import { LogoutAPI } from "@/lib/api/Auth";

type Role = "pm" | "user";

type NavLink = {
    title: string;
    href: string;
    allowedRoles?: Role[];
};

type BaseMenuItem = {
    id: string;
    title: string;
    icon: LucideIcon;
    allowedRoles?: Role[];
};

type MenuItem = BaseMenuItem & (
    | {
        href: string;
        children?: never;
    }
    | {
        children: NavLink[];
        href?: never;
    }
);


function hasAccess(role: Role, allowedRoles?: Role[]) {
    return !allowedRoles || allowedRoles.includes(role);
}
function getVisibleMenus(menus: MenuItem[], role: Role) {

    return menus.filter((item) => hasAccess(role, item.allowedRoles))
        .flatMap((item): MenuItem[] => {

            if (item.children) {
                const children = item.children.filter((child) => hasAccess(role, child.allowedRoles))

                if (children.length === 0) {
                    return [];
                }


                return [
                    {
                        ...item,
                        children
                    }
                ]
            }
            return [item]
        })

}

export function AppSidebar({ role }: { role: Role }) {
    const menuItems: MenuItem[] = [
        {
            id: "dashboard",
            title: "Dashboard",
            href: "/dashboard",
            icon: LayoutDashboard,
        },
        {
            id: "members",
            title: "My Members",
            icon: FolderKanban,
            allowedRoles: ["pm"],
            children: [
                {
                    title: "All Members",
                    href: "/members",
                },
                {
                    title: "Add Members",
                    href: "/members/new",
                },
            ],
        },
        {
            id: "projects",
            title: "My Projects",
            icon: FolderKanban,
            allowedRoles: ["pm"],
            children: [
                {
                    title: "All Projects",
                    href: "/projects",

                },
                {
                    title: "Add Project",
                    href: "/projects/new",
                },
            ],
        },
        {
            id: "tasks",
            title: "My Tasks",
            icon: CheckSquare,
            allowedRoles: ["pm", "user"],
            children: [
                {
                    title: "All Tasks",
                    href: "/tasks",
                },
                {
                    title: "Add Task",
                    href: "/tasks/new",
                    allowedRoles: ["pm"]
                },

                {
                    title: role == "pm" ? "Waiting for Approval" : "In review",
                    href: "/tasks/in-review",
                    allowedRoles: ["pm", "user"]
                },
            ],
        },
    ];
    const visibleMenus = getVisibleMenus(menuItems, role);
    const pathname = usePathname();

    const routes = visibleMenus.flatMap((item) => item.children ? item.children.map((child) => child.href) : [item.href])


    const activeRoute = routes.sort((a, b) => b.length - a.length).find((href) => pathname == href || pathname.startsWith(`${href}/`))

    const activeParent = visibleMenus.find((item) => item.children?.some((child) => child.href === activeRoute));


    const [menuState, setMenuState] = useState<{ pathname: string; id: string | null; } | null>(null);
    const openMenu = menuState?.pathname === pathname ? menuState.id : activeParent?.id ?? null;

    const handleMenuChange = (id: string | null) => {
        setMenuState({ pathname, id });
    };


    const router = useRouter();
    const [logoutModal, setLogoutModal] = useState(false);

    const onConfirm = async () => {
        try {
            const response = await LogoutAPI();
            if (!response.success) {
                return;
            }
            setLogoutModal(false);
            router.replace("/login")
        } catch (err) {
            console.log(err)
        }
    }


    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>
                        LOGO
                    </SidebarGroupLabel>

                    <SidebarGroupContent>

                        <SidebarMenu>
                            {visibleMenus.map((item) => {
                                const Icon = item.icon;

                                if (item.children) {
                                    const isActive = activeParent?.id === item.id;
                                    const isOpen = openMenu === item.id;

                                    return (
                                        <SidebarMenuItem key={item.id}>
                                            <Collapsible
                                                open={isOpen}
                                                onOpenChange={(open) =>
                                                    handleMenuChange(open ? item.id : null)
                                                }
                                            >
                                                <CollapsibleTrigger className={"cursor-pointer"} render={
                                                    <SidebarMenuButton
                                                        tooltip={item.title}
                                                        isActive={isActive}
                                                    />}
                                                >
                                                    <Icon />
                                                    <span>{item.title}</span>

                                                    <ChevronRight className={`ml-auto transition-transform duration-200 ${isOpen ? "rotate-90" : "rotate-0"}`} />
                                                </CollapsibleTrigger>

                                                <CollapsibleContent>
                                                    <SidebarMenuSub>
                                                        {item.children.map((child) => {
                                                            const childActive = activeRoute === child.href;

                                                            return (
                                                                <SidebarMenuSubItem key={child.href}>
                                                                    <SidebarMenuSubButton
                                                                        isActive={childActive}
                                                                        render={
                                                                            <Link
                                                                                className={`${isActive ? "text-primary" : ""}`}
                                                                                href={child.href}
                                                                                aria-current={pathname === child.href ? "page" : undefined}
                                                                            />
                                                                        }
                                                                    >
                                                                        <span>{child.title}</span>
                                                                    </SidebarMenuSubButton>
                                                                </SidebarMenuSubItem>
                                                            );
                                                        })}
                                                    </SidebarMenuSub>
                                                </CollapsibleContent>
                                            </Collapsible>
                                        </SidebarMenuItem>
                                    );
                                }

                                return (
                                    <SidebarMenuItem key={item.id}>
                                        <SidebarMenuButton
                                            tooltip={item.title}
                                            isActive={activeRoute === item.href}
                                            render={
                                                <Link
                                                    href={item.href}
                                                    onClick={() => handleMenuChange(null)}
                                                    aria-current={pathname === item.href ? "page" : undefined}
                                                />
                                            }
                                        >
                                            <Icon />
                                            <span>{item.title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>

                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <div className="mt-auto space-y-2 border-t pt-5">
                    <Link
                        href="/settings"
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

                <Dialog open={logoutModal} onOpenChange={setLogoutModal}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Are you absolutely sure?</DialogTitle>
                            <DialogDescription className="mt-3">
                                You’ll need to sign in again to access your tasks and projects.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="mt-4 gap-2">
                            <DialogClose className={"bg-gray-400 h-11 text-sm font-semibold cursor-pointer text-white px-3 rounded-lg"}>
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
            </SidebarFooter>
        </Sidebar>
    );
}