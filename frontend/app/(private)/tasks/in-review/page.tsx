"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
    Search,
    Trash2,
    EyeIcon,
    AlertTriangle,
    ClipboardCheck,
    Clock3,
    FolderKanban,
    Inbox,
} from "lucide-react";

import { isAxiosError } from "axios";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import API from "@/lib/api/API";
import { AllTasks, PaginationMeta } from "@/types/global";

import moment from "moment";
import { toast } from "sonner";

import CustomPagination from "@/components/custom-pagination";
import useDebounce from "@/components/debounced-search";

export default function InReviewTasksPage() {
    const [tasks, setTasks] = useState<AllTasks[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [refreshKey, setRefreshKey] = useState(0);

    const [pagination, setPagination] = useState<PaginationMeta>({
        page: 1,
        perPage: 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
    });

    // Delete modal states

    const [selectedTask, setSelectedTask] = useState<AllTasks | null>(null);

    const [deleteLoading, setDeleteLoading] = useState(false);
    const [forceDelete, setForceDelete] = useState(false);

    const defaultDeleteMessage = "Are you sure you want to delete this task?";

    const [deleteModalContent, setDeleteModalContent] =
        useState(defaultDeleteMessage);

    const debouncedSearch = useDebounce(search, 400);

    // ==================== Fetch Tasks ====================

    useEffect(() => {
        const controller = new AbortController();

        async function fetchReviewTasks() {
            setLoading(true);

            try {
                const response = await API.get("/tasks", {
                    params: {
                        page,
                        perPage,
                        search: debouncedSearch,
                        status: "inreview"
                    },
                    signal: controller.signal,
                });

                if (!controller.signal.aborted && response.data.success) {
                    setTasks(response.data.data.tasks);
                    setPagination(response.data.data.pagination);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                toast.error(
                    isAxiosError(error)
                        ? error.response?.data?.message || "Failed to retrieve tasks"
                        : "Something went wrong",
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchReviewTasks();

        return () => controller.abort();
    }, [page, perPage, debouncedSearch, refreshKey]);


    const handlePerPageChange = (value: number) => {
        setPerPage(value);
        setPage(1);
    };


    const handleDeleteTask = (task: AllTasks) => {
        setSelectedTask(task);
        setForceDelete(false);
        setDeleteModalContent(defaultDeleteMessage);
    };

    const confirmDeleteTask = async () => {
        if (!selectedTask || deleteLoading) return;

        try {
            setDeleteLoading(true);

            const response = await API.delete(`/tasks/${selectedTask.id}`, {
                params: {
                    forceDelete,
                },
            });

            if (response.data.success) {
                const confirmationRequired = response.data.data?.confirmationRequired;

                if (confirmationRequired && !forceDelete) {
                    setDeleteModalContent(response.data.message);
                    setForceDelete(true);

                    return;
                }

                setTasks((prev) => prev.filter((task) => task.id !== selectedTask.id));

                setSelectedTask(null);
                setForceDelete(false);


                if (tasks.length === 1 && page > 1) {
                    setPage((prev) => prev - 1);
                } else {
                    setRefreshKey((prev) => prev + 1);
                }

                toast.success(response.data.message || "Task deleted successfully");
            }
        } catch (error) {
            toast.error(
                isAxiosError(error)
                    ? error.response?.data?.message || "Failed to delete task"
                    : "Something went wrong",
            );
        } finally {
            setDeleteLoading(false);
        }
    };


    return (
        <>
            <div className="space-y-6 p-4 md:p-8">

                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">


                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            In Review Tasks
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage tasks that are currently waiting for approval.
                        </p>
                    </div>

                    <Badge className="gap-2 border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-700">
                        <Clock3 size={14} />
                        Awaiting Approval
                    </Badge>
                </div>

                <Card className="border-none p-0 shadow-sm">
                    <CardContent className="p-4">
                        <div className="relative">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            />

                            <Input
                                placeholder="Search tasks or projects..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                className="h-11 pl-10"
                            />
                        </div>
                    </CardContent>
                </Card>


                <Card className="overflow-hidden border-none p-0 shadow-sm">
                    <CardContent className="p-0">
                        <div className="flex items-center justify-between gap-3 border-b p-5">
                            <h2 className="font-semibold">In Review Lists</h2>
                        </div>

                        <Table>
                            <TableHeader className="bg-violet-100 hover:bg-violet-100!">
                                <TableRow>
                                    <TableHead className="min-w-60 px-5">Task</TableHead>

                                    <TableHead className="min-w-45">Project</TableHead>

                                    <TableHead className="text-center">Priority</TableHead>

                                    <TableHead>Assigned On</TableHead>

                                    <TableHead className="text-center">Created By</TableHead>

                                    <TableHead className="text-center">Status</TableHead>

                                    <TableHead className="px-5 text-center">Actions</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-40 text-center">
                                            <div className="flex flex-col items-center justify-center gap-3">
                                                <Spinner className="size-7 text-violet-500" />

                                                <p className="text-sm text-muted-foreground">
                                                    Loading review tasks...
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : tasks.length > 0 ? (
                                    tasks.map((task) => (
                                        <TableRow
                                            key={task.id}
                                            className="transition-colors hover:bg-violet-50/40"
                                        >

                                            <TableCell className="max-w-65 px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                                                        <ClipboardCheck size={17} />
                                                    </div>

                                                    <span
                                                        title={task.subject}
                                                        className="truncate text-sm font-medium"
                                                    >
                                                        {task.subject}
                                                    </span>
                                                </div>
                                            </TableCell>

                                            {/* Project */}

                                            <TableCell className="max-w-55">

                                                <span
                                                    title={task.project_title}
                                                    className="truncate text-sm"
                                                >
                                                    {task.project_title}
                                                </span>
                                            </TableCell>

                                            {/* Priority */}

                                            <TableCell className="text-center">
                                                <Badge
                                                    className={
                                                        task.priority < 5
                                                            ? "bg-red-100 text-red-700"
                                                            : task.priority < 15
                                                                ? "bg-amber-100 text-amber-700"
                                                                : "bg-green-100 text-green-700"
                                                    }
                                                >
                                                    {task.priority}
                                                </Badge>
                                            </TableCell>

                                            {/* Assigned Date */}

                                            <TableCell>
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-sm">
                                                        {moment(task.date).format("DD-MM-YYYY")}
                                                    </span>

                                                    <span className="text-xs text-muted-foreground">
                                                        {moment(task.date).fromNow()}
                                                    </span>
                                                </div>
                                            </TableCell>


                                            <TableCell>
                                                <div className="flex justify-center">
                                                    <Badge variant="outline" className="font-normal">
                                                        {task.created_by || "—"}
                                                    </Badge>
                                                </div>
                                            </TableCell>

                                            {/* Review Status */}

                                            <TableCell className="text-center">
                                                <Badge className="gap-1.5 border border-amber-200 bg-amber-50 font-normal text-amber-700">
                                                    <Clock3 size={13} />
                                                    In Review
                                                </Badge>
                                            </TableCell>

                                            {/* Actions */}

                                            <TableCell className="px-5">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Link
                                                        href={`/tasks/${task.id}/view`}
                                                        aria-label="View task"
                                                        title="View task"
                                                        className={`${buttonVariants({
                                                            variant: "ghost",
                                                            size: "icon",
                                                        })} text-violet-600 hover:bg-violet-100 hover:text-violet-700`}
                                                    >
                                                        <EyeIcon size={17} />
                                                    </Link>

                                                    {task.isOwner && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            title="Delete task"
                                                            aria-label="Delete task"
                                                            onClick={() => handleDeleteTask(task)}
                                                            className="text-red-500 hover:bg-red-50 hover:text-red-600"
                                                        >
                                                            <Trash2 size={17} />
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-65">
                                            <div className="flex flex-col items-center justify-center gap-3 text-center">
                                                <div className="flex size-16 items-center justify-center rounded-full bg-violet-50 text-violet-400">
                                                    <Inbox size={30} />
                                                </div>

                                                <h3 className="font-semibold">No tasks in review</h3>

                                                <p className="max-w-75 text-sm text-muted-foreground">
                                                    {search
                                                        ? "No tasks match your search. Try a different keyword."
                                                        : "Tasks submitted for approval will appear here."}
                                                </p>

                                                {search && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSearch("");
                                                            setPage(1);
                                                        }}
                                                    >
                                                        Clear Search
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Pagination */}

                {pagination.totalPages > 1 && (
                    <CustomPagination
                        pagination={pagination}
                        page={page}
                        perPage={perPage}
                        setPage={setPage}
                        setPerPage={handlePerPageChange}
                        loading={loading}
                    />
                )}
            </div >

            {/* Delete Confirmation Dialog */}

            < Dialog
                open={!!selectedTask
                }
                onOpenChange={(open) => {
                    if (!open && !deleteLoading) {
                        setSelectedTask(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-red-100 text-red-600">
                            <AlertTriangle size={26} />
                        </div>

                        <DialogTitle className="text-center">Delete this task?</DialogTitle>

                        <DialogDescription className="text-center">
                            {deleteModalContent}
                        </DialogDescription>
                    </DialogHeader>

                    {selectedTask && (
                        <div className="rounded-lg border bg-muted/40 p-4">
                            <p className="mb-1 text-xs text-muted-foreground">
                                Selected task
                            </p>

                            <p className="text-sm font-semibold">{selectedTask.subject}</p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                {selectedTask.project_title}
                            </p>
                        </div>
                    )}

                    <DialogFooter className="mt-3 gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={deleteLoading}
                            onClick={() => setSelectedTask(null)}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="button"
                            variant="destructive"
                            disabled={deleteLoading}
                            onClick={confirmDeleteTask}
                        >
                            {deleteLoading && <Spinner />}

                            {forceDelete ? "Yes, delete anyway" : "Delete Task"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog >
        </>
    );
}
