"use client";

import {
    LayoutDashboard,
    CheckSquare,
    Plus,
    FolderKanban,
    ChevronRight,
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

const menuItems = [
    {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        title: "My Projects",
        icon: FolderKanban,
        children: [
            {
                title: "Project",
                href: "/projects",
            },
            {
                title: "Add Project",
                href: "/projects/new",
            },
        ],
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

export function AppSidebar() {
    const pathname = usePathname();

    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>
                        TaskFlow
                    </SidebarGroupLabel>

                    <SidebarGroupContent>
                        <SidebarMenu>
                            {menuItems.map((item) => {
                                const href = !!item.children?.length;
                                const isActive = href ? item.children!.some((child) => pathname === child.href || pathname.startsWith(`${child.href}/`))
                                    : pathname === item.href ||
                                    pathname.startsWith(`${item.href}/`);

                                if (href) {
                                    return (
                                        <Collapsible
                                            key={item.title}
                                            defaultOpen={isActive}
                                            className="group/collapsible"
                                        >
                                            <SidebarMenuItem  >
                                                <CollapsibleTrigger >
                                                    <SidebarMenuButton
                                                        tooltip={item.title}
                                                        isActive={isActive}
                                                    >
                                                        <FolderKanban />
                                                        <span>{item.title}</span>
                                                        <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
                                                    </SidebarMenuButton>
                                                </CollapsibleTrigger>

                                                <CollapsibleContent>
                                                    <SidebarMenuSub>
                                                        {item.children!.map((child) => {
                                                            const childActive =
                                                                pathname === child.href ||
                                                                pathname.startsWith(
                                                                    `${child.href}/`
                                                                );

                                                            return (
                                                                <SidebarMenuSubItem
                                                                    key={child.href}
                                                                >
                                                                    <SidebarMenuSubButton
                                                                        isActive={childActive}
                                                                    >
                                                                        <Link href={child.href}>
                                                                            <span>{child.title}</span>
                                                                        </Link>
                                                                    </SidebarMenuSubButton>
                                                                </SidebarMenuSubItem>
                                                            );
                                                        })}
                                                    </SidebarMenuSub>
                                                </CollapsibleContent>
                                            </SidebarMenuItem>
                                        </Collapsible>
                                    );
                                }

                                const Icon = item.icon!;

                                return (
                                    <SidebarMenuItem key={item.href}>
                                        <SidebarMenuButton

                                            isActive={isActive}
                                            tooltip={item.title}
                                        >
                                            <Link href={item.href!}>
                                                <Icon />
                                                <span>{item.title}</span>
                                            </Link>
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