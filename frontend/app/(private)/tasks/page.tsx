"use client";

import { useEffect, useMemo, useState } from "react";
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
    Inbox,
    Clock3,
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
} from "@/components/ui/select";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar"
import API from "@/lib/api/API";
import { AllTasks, PaginationMeta, TodoFilters } from "@/types/global";
import moment from "moment";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import CustomPagination from "@/components/custom-pagination";
import useDebounce from "@/components/debounced-search";
import { useAuth } from "@/context/auth-context";


export default function TodosPage() {
    const { user } = useAuth()
    const isMember = user?.role != "pm";

    const [todos, setTasks] = useState<AllTasks[]>([]);
    const [search, setSearch] = useState("");
    const [forceDelete, setForceDelete] = useState(false);
    const [selectedTasks, setselectedTasks] = useState<string[]>([]);
    const [openModal, setOpenModal] = useState({
        delete: false,
        complete: false,
    })
    const delteDefaultMsg = "Are you sure you want to delete this task"
    const [deleteModalContent, setDeleteModalContent] = useState(delteDefaultMsg);
    const [deleteId, setDeleteId] = useState<string>("");
    const [deleteLoading, setDeleteLoading] = useState({
        delete: false,
        complete: false,
        fetch: false,
    })
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [pagination, setPagination] = useState<PaginationMeta>({
        page: page,
        perPage: perPage,
        total: 0,
        totalPages: 0,
        hasNextPage: true,
        hasPreviousPage: false
    });
    const [refreshKey, setRefreshKey] = useState(0);

    const debouncedSearch = useDebounce(search, 400)

    useEffect(() => {
        const getTodos = async () => {
            setselectedTasks([]);
            try {
                const response = await API.get("/tasks", {
                    params: {
                        page,
                        perPage,
                        search: debouncedSearch,
                    },
                });
                console.log(response.data)
                if (response.data.success) {
                    setTasks(response.data.data.tasks);
                    setPagination(response.data.data?.pagination)
                }
            } catch (err) {
                console.log(err)
            } finally {
                setDeleteLoading((prev) => ({
                    ...prev,
                    fetch: false
                }));
            }
        }


        getTodos()
    }, [perPage, page, debouncedSearch, refreshKey]);



    const handleDeleteTodo = async (id: string) => {
        setDeleteId(id)
        setForceDelete(false);
        setDeleteModalContent(delteDefaultMsg);
        setOpenModal(prev => ({
            ...prev,
            delete: true,
        }));


    }

    const confirmDeleteTodo = async () => {
        if (!deleteId || deleteLoading) return;

        try {
            setDeleteLoading((prev) => ({
                ...prev,
                delete: true
            }))
            const response = await API.delete(`/tasks/${deleteId}`, {
                params: {
                    forceDelete,
                },
            }
            );

            if (response.data.success) {
                const confirmationRequired = response.data.data.confirmationRequired;

                if (confirmationRequired && !forceDelete) {
                    setDeleteModalContent(response.data.message);
                    setForceDelete(true);
                    return null;
                }

                setTasks((prev) => prev.filter((todo) => String(todo.id) != deleteId))
                setselectedTasks((prev) => prev.filter(id => String(id) != deleteId))

                setOpenModal(prev => ({
                    ...prev,
                    delete: false,
                }));
                setDeleteId("");
                setForceDelete(false);
                setRefreshKey((prev) => prev + 1);
                toast.success(response.data.message)

            }

        } catch (err) {
            setOpenModal(prev => ({
                ...prev,
                delete: false,
            }));
            toast.error(err?.response.data.message);
        } finally {
            setDeleteLoading((prev) => ({
                ...prev,
                delete: false
            }));
        }
    };


    const statusStyles = {
        incompleted: { label: "Incomplete", variant: "destructive" },
        completed: { label: "Completed", variant: "outline" },
        progress: { label: "In progress", variant: "secondary" },
        in_review: { label: "In review", variant: "default" },
    } as const;

    const handlePerPageChange = (value: number) => {
        setPerPage(value);
        setPage(1);
    };


    const makeCompelete = async (actionType: { type?: string | undefined } = { type: "complete" }) => {

        console.log(selectedTasks)
        const URL = `/tasks/make${actionType.type == "incomplete" ? "in" : ""}-complete`
        try {

            const response = await API.post(`/tasks/submit`, {
                ids: selectedTasks,
            });

            if (response.data.success) {
                const { updatedTodos: update_todo } = response.data.data;
                console.log(update_todo)
                // setTasks((prev) =>
                //     prev.map((todo) => {
                //         const updated = update_todo.find((item) => item.id == todo.id);
                //         return updated ? { ...todo, ...updated } : todo;
                //     })
                // )

                toast.success(response.data.data.msg)
                setselectedTasks([])
            }

        } catch (err) {
            console.log(err)
            toast.error(err?.response.data.message);

        }
    }

    return (
        <>
            <div className="p-8">

                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">My Tasks</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Manage and organize all your tasks.
                        </p>
                    </div>

                    {
                        !isMember && (
                            <Link className={(buttonVariants({ variant: "default" }))} href="/tasks/new">
                                <Plus size={18} className="mr-2" />
                                Add New Task
                            </Link>
                        )
                    }
                </div>

                {/* Search and Filter */}
                <Card className="mb-6 border-none shadow-sm p-0!">
                    <CardContent className="flex flex-col gap-4 p-5 sm:flex-row">
                        <div className="relative flex-1">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <Input
                                placeholder="Search your tasks..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        {/* <Select value={filters.status} defaultValue={"all"}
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
                                <SelectItem value="incompleted">In Completed</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                        </Select> */}
                    </CardContent>
                </Card>


                <Card className="border-none p-0">
                    <CardContent className="p-0">
                        <div className="border-b p-5 flex justify-between">
                            <h2 className="font-semibold">
                                All Your Tasks
                            </h2>
                            {
                                selectedTasks.length > 0 && (

                                    <div className="flex gap-4">
                                        <p className="text-gray-600">{selectedTasks.length} of {todos.length} Selected</p>
                                    </div>
                                )
                            }
                        </div>


                        <div className="space-y-4">



                            <Table>
                                <TableHeader className="bg-violet-100 hover:bg-violet-100! ">
                                    <TableRow>
                                        <TableHead className="w-15 px-5">
                                            <Checkbox
                                                className={"cursor-pointer w-5 h-5 border border-violet-400"}
                                                aria-label="Select all tasks"
                                                checked={todos.filter((todo) => todo.completed != "completed").length > 0 && todos.filter((todo) => todo.completed != "completed").every((eve) => selectedTasks.includes(String(eve.id)))}
                                                onCheckedChange={(checked) => (
                                                    setselectedTasks(checked ? todos.filter((todo) => todo.completed != "completed").map((todo) => todo.id.toString()) : [])
                                                )}

                                            />
                                        </TableHead>

                                        <TableHead>
                                            <div className="max-w-[250px]">
                                                {
                                                    selectedTasks.length > 0 ? (

                                                        <div className="flex items-center gap-3">
                                                            <Button variant={"success"}
                                                                onClick={() => setOpenModal((prev) => ({
                                                                    ...prev,
                                                                    complete: !prev.complete
                                                                }))}
                                                                type="button"
                                                                className="flex items-center gap-1 h-auto py-1">
                                                                <TicketCheckIcon size={18} />
                                                                Mark as Complete
                                                            </Button>

                                                        </div>
                                                    ) : (
                                                        <span>
                                                            Task
                                                        </span>
                                                    )
                                                }
                                            </div>
                                        </TableHead>
                                        <TableHead className="">Projects Title</TableHead>
                                        <TableHead className="text-center">Priority</TableHead>
                                        <TableHead>Assigned On</TableHead>
                                        <TableHead className="text-center">Created by</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                        <TableHead className="text-center  px-5">
                                            Actions
                                        </TableHead>

                                    </TableRow>
                                </TableHeader>

                                <TableBody>

                                    {
                                        deleteLoading.fetch ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={8}
                                                    className="h-24 text-center text-muted-foreground"
                                                >
                                                    <div className="flex items-center justify-center">
                                                        <Spinner className="text-violet-500 w-8 h-8" />
                                                    </div>
                                                </TableCell>
                                            </TableRow>

                                        ) : todos.length > 0 ? (
                                            todos.map((todo) => {

                                                const status = statusStyles[todo.completed as keyof typeof statusStyles] ?? {
                                                    label: todo.completed,
                                                    variant: "default" as const,
                                                };
                                                return (
                                                    <TableRow
                                                        key={todo.id}
                                                        data-state={
                                                            selectedTasks.includes(String(todo.id)) ? "selected" : undefined
                                                        }
                                                    >

                                                        <TableCell className="px-5">
                                                            <Checkbox
                                                                disabled={todo.completed == "completed"}
                                                                className={`${todo.completed != "completed" ? "cursor-pointer" : "cursor-not-allowed"} w-5 h-5 border border-violet-400 ${todo.completed == "completed" ? "data-checked:border-yellow-500 data-checked:bg-yellow-500" : ""}`}
                                                                aria-label={`Select ${todo.subject}`}
                                                                checked={selectedTasks.includes(String(todo.id)) || todo.completed == "completed"}
                                                                onCheckedChange={(checked) => {
                                                                    setselectedTasks((prev) => checked ? [...prev, String(todo.id)] : prev.filter((id) => id != String(todo.id)))
                                                                }}
                                                            />
                                                        </TableCell>

                                                        <TableCell className=" max-w-62.5">
                                                            <span className={`block truncate select-none ${(selectedTasks.some((sTodo) => sTodo == String(todo.id)) || todo.completed == "completed") && "line-through text-gray-500"} `}>
                                                                {todo.subject}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className=" max-w-62.5">
                                                            <span className={`block truncate select-none `}>
                                                                {todo.project_title}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="text-center">
                                                            <Badge
                                                                className={
                                                                    `${todo.priority < 5 ? "bg-red-100 text-red-700 hover:bg-red-100" : todo.priority < 15
                                                                        ? "bg-amber-100 text-amber-700 hover:bg-amber-100"
                                                                        : "bg-green-100 text-green-700 hover:bg-green-100"} `

                                                                }
                                                            >
                                                                {todo.priority}
                                                            </Badge>
                                                        </TableCell>

                                                        <TableCell>
                                                            <div className="flex flex-col gap-1">
                                                                <span className="text-sm">
                                                                    {moment(todo.date).format("DD-MM-YYYY")}
                                                                </span>

                                                                <span className="text-xs text-muted-foreground">
                                                                    {moment(todo.date).fromNow()}
                                                                </span>
                                                            </div>
                                                        </TableCell>

                                                        <TableCell>
                                                            {todo.created_by && (
                                                                <div className={`mx-auto select-none rounded-full ${todo.created_by == "Me" ? "bg-violet-500" : "bg-yellow-500"} w-8 h-8 flex items-center justify-center text-nowrap overflow-clip text-xs text-white`}>
                                                                    {todo.created_by}
                                                                </div>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex justify-center">
                                                                {todo.completed === "in_review" ? (
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="mx-auto gap-1.5 border-amber-200 bg-amber-50 text-xs font-normal text-amber-700"
                                                                    >
                                                                        <Clock3 size={13} aria-hidden="true" />
                                                                        In Review
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge
                                                                        variant={status.variant}
                                                                        className={`mx-auto text-xs font-normal ${todo.completed === "completed"
                                                                            ? "border-green-200 bg-green-50 text-green-700"
                                                                            : ""
                                                                            }`}
                                                                    >
                                                                        {status.label}
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center justify-center gap-1">

                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    aria-label="Edit task"
                                                                >
                                                                    <Link href={`/tasks/${todo.id}/view`}>
                                                                        <EyeIcon size={17} />
                                                                    </Link>
                                                                </Button>
                                                                {
                                                                    todo.isOwner && (
                                                                        <>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                aria-label="Edit task"
                                                                            >
                                                                                <Link href={`/tasks/${todo.id}/edit`}>
                                                                                    <Pencil size={17} />
                                                                                </Link>
                                                                            </Button>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                aria-label="Delete task"
                                                                                onClick={() => handleDeleteTodo(String(todo.id))}
                                                                                className="text-red-500 hover:bg-red-50 hover:text-red-600"
                                                                            >
                                                                                <Trash2 size={17} />
                                                                            </Button>
                                                                        </>
                                                                    )
                                                                }
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })
                                        ) : (

                                            <TableRow>
                                                <TableCell
                                                    colSpan={8}
                                                    className="h-24 text-center text-muted-foreground"
                                                >
                                                    <div className="flex flex-col items-center justify-center gap-3 text-center">
                                                        <div className="flex size-16 items-center justify-center rounded-full bg-violet-50 text-violet-400">
                                                            <Inbox size={30} />
                                                        </div>

                                                        <h3 className="font-semibold">No tasks found</h3>

                                                        <p className="max-w-75 text-sm text-muted-foreground">
                                                            {search ? "No tasks match your search. Try a different keyword." : "No Tasks found here."}                                                        </p>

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
                        </div>

                    </CardContent >
                </Card>
                {
                    pagination.totalPages > 1 && (
                        <CustomPagination pagination={pagination}
                            page={page}
                            perPage={perPage}
                            setPage={setPage}
                            setPerPage={handlePerPageChange}
                            loading={deleteLoading.fetch} />)
                }

            </div>
            <Dialog open={openModal.complete} onOpenChange={(open) => setOpenModal((prev) => ({
                ...prev,
                complete: open
            }))}>
                <DialogContent className="sm:max-w-md">

                    <DialogHeader>
                        <DialogTitle>Submit task for review?</DialogTitle>
                        <DialogDescription>
                            This will move the task to In Review so it can be reviewed before completion.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-4 gap-2">
                        <DialogClose
                            className={"bg-yellow-300 font-medium hover:bg-yellow-400 transition-all w-25 rounded-lg cursor-pointer"}>
                            Close
                        </DialogClose>

                        <Button
                            onClick={makeCompelete}
                            variant="success"
                            className={'w-25'}
                            disabled={deleteLoading.complete}
                        >
                            {deleteLoading.complete && <Spinner />}
                            Submit
                        </Button>
                    </DialogFooter>

                </DialogContent>
            </Dialog>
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
                            disabled={deleteLoading.delete}
                        >
                            {deleteLoading.delete && <Spinner />}
                            {forceDelete ? "Yes, delete anyway" : "Delete Task"}
                        </Button>
                    </DialogFooter>

                </DialogContent>
            </Dialog>

        </>
    );
}