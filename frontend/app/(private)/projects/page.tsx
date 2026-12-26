"use client"
import API from '@/lib/api/API';
import { AllProjects } from '@/types/global';
import { isAxiosError } from 'axios';
import React, { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner';
import Link from "next/link";
import {
    Plus,
    Search,
    AlertTriangle,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
} from "@/components/ui/select";



import { TodoFilters } from "@/types/global";
import { Spinner } from "@/components/ui/spinner";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BoardLane, DraggedProject, LaneType, } from '@/components/BoardLane';



const Page = () => {
    const [projects, setProjects] = useState<AllProjects>();
    const [search, setSearch] = useState("");
    const [forceDelete, setForceDelete] = useState(false);
    const [selectedProject, setSelectedProject] = useState<{ projectID: string } | null>(null);

    const delteDefaultMsg = "Are you sure you want to delete this task"
    const [deleteModalContent, setDeleteModalContent] = useState(delteDefaultMsg);
    const [deleteLoading, setDeleteLoading] = useState(false)
    const [loading, setLoading] = useState(true)
    const [filters, setFilters] = useState<TodoFilters>({
        status: 'all',
        search: "",
        perPage: 10,
        page: 1
    })


    const [draggedProject, setDraggedProject] = useState<DraggedProject | null>(null);
    const [pendingMove, setPendingMove] = useState<{ projectId: string; from: LaneType; to: LaneType } | null>(null);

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
    const handleDropTask = useCallback(
        (projectID: string, to: LaneType) => {

            if (!draggedProject) return;

            setPendingMove({
                projectId: projectID,
                from: draggedProject.from,
                to
            });

            setDraggedProject(null);

        },
        [draggedProject]
    );
    const handleCofirmMove = async () => {
        setLoading(true)
        if (!pendingMove) return;
        const { from, to, projectId } = pendingMove;

        try {
            const response = await API.patch(`/projects/${projectId}/update`, {
                project_status: to.toUpperCase()
            });
            if (response.data.success) {
                toast.success(response.data.message)
                setProjects((prev: any) => {
                    const project = prev[from].find((pr: any) => pr.id == projectId);
                    return {
                        ...prev,
                        [from]: prev[from].filter((pr: any) => pr.id != projectId),
                        [to]: [
                            ...prev[to],
                            {
                                ...project,
                                project_status: to
                            }
                        ]
                    }
                })
                setPendingMove(null)
            }

        } catch (err) {
            toast.error(err.response.data.message || "Something went wrong.")
        } finally {
            setLoading(false)
        }


    }
    const confirmDeleteTodo = async () => {

        if (!selectedProject?.projectID) return;
        try {

            const response = await API.delete(`/projects/${selectedProject.projectID}`);

            console.log(response.data)

        } catch (err) {
            toast.error(err.response.data.message)
            console.log(err)
        }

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
                    <BoardLane
                        onDeleteClick={(projectID) => setSelectedProject({ projectID })}
                        onDropTask={handleDropTask}
                        draggedProject={draggedProject}
                        onDragStart={setDraggedProject}
                        onDragEnd={() => setDraggedProject(null)}
                        loading={loading}
                        type="not_assigned"
                        title={"Not Assigned"}
                        tasks={projects?.not_assigned}
                    />
                    <BoardLane
                        onDeleteClick={(projectID) => setSelectedProject({ projectID })}
                        onDropTask={handleDropTask}
                        draggedProject={draggedProject}
                        onDragStart={setDraggedProject}
                        onDragEnd={() => setDraggedProject(null)}
                        loading={loading} type="assigned" title={"Assigned Projects"} tasks={projects?.assigned} />
                    <BoardLane
                        onDeleteClick={(projectID) => setSelectedProject({ projectID })}
                        onDropTask={handleDropTask}
                        draggedProject={draggedProject}
                        onDragStart={setDraggedProject}
                        onDragEnd={() => setDraggedProject(null)}
                        loading={loading} type="completed" title={"Completed Projects"} tasks={projects?.completed} />

                </div>



            </div>
            <Dialog open={pendingMove != null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingMove(null)
                    }
                }}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className={"text-2xl font-semibold capitalize"}>{pendingMove?.to == "assigned" ? "Assigned Projects" : pendingMove?.to == "completed" ? "Complete your project" : ""}</DialogTitle>
                        <DialogDescription>
                            {pendingMove?.to == "assigned" ? "Are your sure you want to change projects status to Assigned" : pendingMove?.to == "completed" ? "Are your sure you want to change projects status to Complete" : ""}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose render={<Button variant="outline">Cancel</Button>} />
                        <Button onClick={handleCofirmMove}>Save changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog open={selectedProject != null} onOpenChange={(open) => {
                if (!open) {
                    setSelectedProject(null)
                }
            }}>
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