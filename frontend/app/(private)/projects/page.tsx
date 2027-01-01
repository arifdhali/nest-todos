"use client"
import API from '@/lib/api/API';
import { AllProjects, ProjectType } from '@/types/global';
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
import BoardLane, { DraggedProject, LaneType, } from '@/components/BoardLane';



const Page = () => {
    const [projects, setProjects] = useState<AllProjects>();
    const [search, setSearch] = useState("");
    const [forceDelete, setForceDelete] = useState(false);
    const [selectedProject, setSelectedProject] = useState<{ projectID: string, type: ProjectType } | null>(null);

    const [loading, setLoading] = useState({
        delete: false,
        save: false,
        loading: false
    })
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
            setLoading((prev) => ({
                ...prev,
                loading: true
            }))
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
                setLoading((prev) => ({
                    ...prev,
                    loading: false
                }))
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
        if (!pendingMove) return;
        const { from, to, projectId } = pendingMove;
        setLoading((prev) => ({
            ...prev,
            save: true,
        }))
        try {
            const response = await API.patch(`/projects/${projectId}/update`, {
                project_status: to.toUpperCase(),
                action: "move"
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
            setLoading((prev) => ({
                ...prev,
                save: false,
                loading: false
            }))
        }
    }



    const confirmDeleteProject = async () => {
        if (!selectedProject?.projectID) return;
        setLoading((prev) => ({
            ...prev,
            delete: true
        }))
        try {
            const response = await API.delete(`/projects/${selectedProject.projectID}`);
            if (response.data.success) {
                const { data } = response;

                const deletedProject = projects && projects[selectedProject?.type].filter((project) => project.id != selectedProject.projectID);
                setProjects((prev) => {
                    if (!prev) return;
                    return {
                        ...prev,
                        [selectedProject.type]: deletedProject
                    }
                })
                setSelectedProject(null)
                toast.success(data.message)
            }


        } catch (err) {
            toast.error(isAxiosError(err) ? err.response?.data.message : "Something went wrong!")
            console.log(err)
        } finally {
            setLoading((prev) => ({
                ...prev,
                delete: false
            }))
        }
    }


    const handleDeleteClick = useCallback((projectID: string, type: ProjectType) => {
        setSelectedProject({ projectID, type });
    }, []);

    const handleDragEnd = useCallback(() => {
        setDraggedProject(null);
    }, []);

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
                        onDeleteClick={handleDeleteClick}
                        onDropTask={handleDropTask}
                        draggedProject={draggedProject}
                        onDragStart={setDraggedProject}
                        onDragEnd={handleDragEnd}
                        loading={loading.loading}
                        type="not_assigned"
                        title={"Not Assigned"}
                        tasks={projects?.not_assigned}
                    />
                    <BoardLane
                        onDeleteClick={handleDeleteClick}
                        onDropTask={handleDropTask}
                        draggedProject={draggedProject}
                        onDragStart={setDraggedProject}
                        onDragEnd={handleDragEnd}
                        loading={loading.loading} type="assigned" title={"Assigned Projects"} tasks={projects?.assigned} />
                    <BoardLane
                        onDeleteClick={handleDeleteClick}
                        onDropTask={handleDropTask}
                        draggedProject={draggedProject}
                        onDragStart={setDraggedProject}
                        onDragEnd={handleDragEnd}
                        loading={loading.loading} type="completed" title={"Completed Projects"} tasks={projects?.completed} />

                </div>



            </div>
            <Dialog open={pendingMove != null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingMove(null)
                    }
                }}
            >
                <DialogContent  >
                    <DialogHeader>
                        <DialogTitle>{pendingMove?.to == "assigned" ? "Assigned Projects" : pendingMove?.to == "completed" ? "Complete your project" : ""}</DialogTitle>
                        <DialogDescription>
                            {pendingMove?.to == "assigned" ? "Are your sure you want to change projects status to Assigned" : pendingMove?.to == "completed" ? "Are your sure you want to change projects status to Complete" : ""}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4 gap-2">
                        <DialogClose render={<Button variant="outline">Cancel</Button>} />

                        <Button
                            onClick={handleCofirmMove}
                            variant="destructive"
                            disabled={loading.save}>
                            {loading.save && <Spinner />}
                            Save changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog open={selectedProject != null} onOpenChange={(open) => {
                if (!open) {
                    setSelectedProject(null)
                }
            }}>
                <DialogContent  >

                    <DialogHeader>
                        <DialogTitle>Delete this project?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this project
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-4 gap-2">
                        <DialogClose render={<Button variant="outline">Cancel</Button>} />
                        <Button
                            onClick={confirmDeleteProject}
                            variant="destructive"
                            disabled={loading.delete}
                        >
                            {loading.delete && <Spinner />}
                            {forceDelete ? "Yes, delete anyway" : "Delete Task"}
                        </Button>
                    </DialogFooter>

                </DialogContent>
            </Dialog>

        </>
    )
}

export default Page