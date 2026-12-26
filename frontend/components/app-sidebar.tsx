"use client";

import { useState } from "react";

import {
    LayoutDashboard,
    CheckSquare,
    FolderKanban,
    ChevronRight,
    type LucideIcon,
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
} from "@/components/ui/sidebar";

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";

type NavLink = {
    title: string;
    href: string;
};

type MenuItem = | {
    id: string;
    title: string;
    icon: LucideIcon;
    href: string;
    isOwner?: boolean;

} | {
    id: string;
    title: string;
    icon: LucideIcon;
    isOwner?: boolean;
    children: NavLink[];
};




export function AppSidebar({ role }: { role: string }) {
    const menuItems: MenuItem[] = [
        {
            id: "dashboard",
            title: "Dashboard",
            href: "/dashboard",
            icon: LayoutDashboard,
            isOwner: role == "pm",
        },
        {
            id: "members",
            title: "My Members",
            icon: FolderKanban,
            isOwner: role == "pm",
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
            isOwner: role == "pm",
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
            isOwner: role == "pm",
            children: [
                {
                    title: "All Tasks",
                    href: "/tasks",
                },
                {
                    title: "Add Task",
                    href: "/tasks/new",
                },
            ],
        },
    ];
    const routes = menuItems.flatMap((item) =>
        "children" in item ? item.children.map((child) => child.href) : [item.href]
    )
    const pathname = usePathname();
    const activeRoute = routes.find((href) => pathname === href || pathname.startsWith(`${href}/`));
    const activeParent = menuItems.find((item) => "children" in item && item.children.some((child) => child.href === activeRoute));


    const [menuState, setMenuState] = useState<{ pathname: string; id: string | null; } | null>(null);
    const openMenu = menuState?.pathname === pathname ? menuState.id : activeParent?.id ?? null;

    const handleMenuChange = (id: string | null) => {
        setMenuState({ pathname, id });
    };

    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>
                        Workspace
                    </SidebarGroupLabel>

                    <SidebarGroupContent>

                        <SidebarMenu>
                            {menuItems.map((item) => {
                                const Icon = item.icon;
                                const { isOwner = false } = item;
                                if (!isOwner) return;
                                if ("children" in item) {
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
                                                <CollapsibleTrigger
                                                    render={
                                                        <SidebarMenuButton
                                                            tooltip={item.title}
                                                            isActive={isActive}
                                                        />
                                                    }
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
                                                                <SidebarMenuSubItem
                                                                    key={child.href}
                                                                >
                                                                    <SidebarMenuSubButton
                                                                        isActive={childActive}
                                                                        render={
                                                                            <Link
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
                                                    aria-current={
                                                        pathname === item.href
                                                            ? "page"
                                                            : undefined
                                                    }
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
        </Sidebar>
    );
}