"use client"
import API from '@/lib/api/API';
import { AllProjects, Lane, ProjectInit, } from '@/types/global';
import { isAxiosError } from 'axios';
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner';
import Link from "next/link";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    TicketCheckIcon,
    InfoIcon,
    EyeIcon,
    AlertTriangle,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectGroup
} from "@/components/ui/select";



import { AllTodos, TodoFilters } from "@/types/global";
import { Spinner } from "@/components/ui/spinner";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BoardLane, LaneType } from '@/components/BoardLane';
const lanes: Lane[] = [
    {
        id: "todo",
        title: "To do",
        tasks: [
            {
                id: "1",
                title: "Prepare quarterly report",
                department: "Finance",
                dueDate: "28 Dec",
            },
            {
                id: "2",
                title: "Call new supplier",
                department: "Purchasing",
                dueDate: "23 Dec",
            },
        ],
    },
    {
        id: "progress",
        title: "In progress",
        tasks: [
            {
                id: "3",
                title: "Update price list",
                department: "Sales",
                dueDate: "22 Dec",
            },
            {
                id: "4",
                title: "Onboard new employee",
                department: "HR",
                dueDate: "4 Jan",
            },
        ],
    },
    {
        id: "completed",
        title: "Completed",
        tasks: [
            {
                id: "5",
                title: "Send client invoices",
                department: "Accounts",
                dueDate: "18 Dec",
            },
        ],
    },
];


const Page = () => {
    const [projects, setProjects] = useState<AllProjects>();
    const [search, setSearch] = useState("");
    const [forceDelete, setForceDelete] = useState(false);
    const [selectedTodos, setSelectedTodos] = useState<string[]>([]);
    const [openModal, setOpenModal] = useState({
        delete: false
    })
    const delteDefaultMsg = "Are you sure you want to delete this task"
    const [deleteModalContent, setDeleteModalContent] = useState(delteDefaultMsg);
    const [deleteId, setDeleteId] = useState<string>("");
    const [deleteLoading, setDeleteLoading] = useState(false)
    const [loading, setLoading] = useState(true)
    const [filters, setFilters] = useState<TodoFilters>({
        status: 'all',
        search: "",
        perPage: 10,
        page: 1
    })

    useEffect(() => {


        const getProjects = async () => {
            setLoading(true)
            try {
                const response = await API.get(`/projects/all-projects`);

                if (response.data.success) {
                    setProjects(response.data.data)
                }
            } catch (err: unknown) {
                if (isAxiosError(err)) {
                    toast.error(err?.response?.data.message);
                } else {
                    toast.error("Something went wrong");
                }
            } finally {
                setLoading(false)
            }
        }
        getProjects();
    }, [])
    // const moveTask = (id: string, to: LaneType) => setLanes((prev) => {
    //     const task = Object.values(prev).flat().find((t) => t.id === id);
    //     if (!task) return prev;
    //     const without = (list: ProjectInit[]) => list.filter((t) => t.id !== id);
    //     const next = {
    //         not_assigned: without(prev.not_assigned),
    //         assigned: without(prev.assigned),
    //         completed: without(prev.completed),
    //     };
    //     next[to] = [...next[to], task];
    //     return next;
    // });
    const confirmDeleteTodo = async () => {
    }
    return (
        <>
            <div className="p-8">

                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">My Projects</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Drag a task to another section or reorder it. With a keyboard, focus a card and use the arrow keys.
                        </p>
                    </div>

                    <Link className={(buttonVariants({ variant: "default" }))} href="/projects/new">
                        <Plus size={18} className="mr-2" />
                        Add New Project
                    </Link>
                </div>

                {/* Search and Filter */}
                <Card className="mb-6 border-none shadow-sm p-0!">
                    <CardContent className="flex flex-col gap-4 p-5 sm:flex-row">
                        <div className="relative flex-1">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <Input
                                placeholder="Search your project..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        <Select value={filters.status} defaultValue={"all"}
                            onValueChange={(value) => setFilters((prev) => ({
                                ...prev,
                                status: value as TodoFilters["status"],
                                page: 1
                            }))
                            }
                        >
                            <SelectTrigger className="w-full sm:w-48">
                                <SelectValue className={"capitalize"} placeholder="All Tasks" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="all">All Tasks</SelectItem>
                                <SelectItem value="progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                        </Select>
                    </CardContent>
                </Card>


                <div className="flex gap-4 overflow-x-auto pb-4">
                    <BoardLane loading={loading} type="not_assigned" title={"Not Assigned"} tasks={projects?.not_assigned} />
                    <BoardLane loading={loading} type="assigned" title={"Assigned Projects"} tasks={projects?.assigned} />
                    <BoardLane loading={loading} type="completed" title={"Completed Projects"} tasks={projects?.completed} />

                </div>

                {/* <Drawer swipeDirection="right" open={showMore} onOpenChange={setShowMore}>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>You have shared with this users</DrawerTitle>
                        <DrawerDescription>You can modfiy it</DrawerDescription>
                    </DrawerHeader>
                    <div className="p-4">
                        
                    </div>
                    <DrawerFooter>
                        <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer> */}

            </div>
            <Dialog open={openModal.delete} onOpenChange={(open) => setOpenModal((prev) => ({
                ...prev,
                delete: open
            }))}>
                <DialogContent className="sm:max-w-md">

                    <DialogHeader>
                        <div className="mb-3 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                            <AlertTriangle size={24} />
                        </div>

                        <DialogTitle>Delete this task?</DialogTitle>

                        <DialogDescription>
                            {deleteModalContent}
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-4 gap-2">
                        <DialogClose
                            className={"bg-yellow-300 font-medium w-25 rounded-lg cursor-pointer"}>
                            Close
                        </DialogClose>

                        <Button
                            onClick={confirmDeleteTodo}
                            variant="destructive"
                            disabled={deleteLoading}
                        >
                            {deleteLoading && <Spinner />}
                            {forceDelete ? "Yes, delete anyway" : "Delete Task"}
                        </Button>
                    </DialogFooter>

                </DialogContent>
            </Dialog>

        </>
    )
}

export default Page