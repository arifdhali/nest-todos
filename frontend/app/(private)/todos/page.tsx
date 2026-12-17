"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    CalendarDays,
    ListTodo,
    Trash,
    TicketCheckIcon,
    TicketXIcon,
    InfoIcon,
    EyeIcon,
    AlertTriangle,
} from "lucide-react";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer"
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

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Checkbox } from "@/components/ui/checkbox";
import DeleteTodoDialog from "@/components/delete-todo-dialog";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar"
import API from "@/lib/api/API";
import { AllTodos, TodoFilters } from "@/types/global";
import moment from "moment";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"
import { Field, FieldLabel } from "@/components/ui/field";


export default function TodosPage() {
    const [todos, setTodos] = useState<AllTodos[]>([]);
    const [search, setSearch] = useState("");
    const [showMore, setShowMore] = useState(false);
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
        const getTodos = async () => {
            setSelectedTodos([]);
            console.log(status)
            try {
                const response = await API.get("/todos", {
                    params: filters
                });
                if (response.data.success) {
                    setTodos(response.data.data)
                }
            } catch (err) {
                console.log(err)
            } finally {
                setLoading(false);
            }
        }


        getTodos()
    }, [filters])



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
            setDeleteLoading(true)
            const response = await API.delete(`/todos/${deleteId}`, {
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

                setTodos((prev) => prev.filter((todo) => String(todo.id) != deleteId))
                setSelectedTodos((prev) => prev.filter(id => String(id) != deleteId))

                setOpenModal(prev => ({
                    ...prev,
                    delete: false,
                }));
                setDeleteId("");
                setForceDelete(false);
                toast.success(response.data.message)

            }

        } catch (err) {
            setOpenModal(prev => ({
                ...prev,
                delete: false,
            }));
            toast.error(err?.response.data.message);
        } finally {
            setDeleteLoading(false);
        }
    };





    const makeCompelete = async (actionType: { type?: string | undefined } = { type: "complete" }) => {

        const URL = `/todos/make${actionType.type == "incomplete" ? "in" : ""}-complete`
        try {

            const response = await API.post(URL, {
                ids: selectedTodos,
            });

            if (response.data.success) {
                const { updatedTodos: update_todo } = response.data.data;

                setTodos((prev) =>
                    prev.map((todo) => {
                        const updated = update_todo.find((item) => item.id == todo.id);
                        return updated ? { ...todo, ...updated } : todo;
                    })
                )

                toast.success(response.data.data.msg)
                setSelectedTodos([])
            }

        } catch (err) {
            console.log(err)
            toast.error(err?.response.data.message);

        }
    }

    const hanldeGroupMaking = () => {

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

                    <Link className={(buttonVariants({ variant: "default" }))} href="/todos/new">
                        <Plus size={18} className="mr-2" />
                        Add New Task
                    </Link>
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
                                <SelectItem value="incompleted">In Completed</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                        </Select>
                    </CardContent>
                </Card>


                <Card className="border-none p-0">
                    <CardContent className="p-0">
                        <div className="border-b p-5 flex justify-between">
                            <h2 className="font-semibold">
                                All Your Tasks
                            </h2>
                            {
                                selectedTodos.length > 0 && (

                                    <div className="flex gap-4">
                                        <p className="text-gray-600">{selectedTodos.length} of {todos.length} Selected</p>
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
                                                checked={todos.filter((todo) => todo.completed != "completed").length > 0 && todos.filter((todo) => todo.completed != "completed").every((eve) => selectedTodos.includes(String(eve.id)))}
                                                onCheckedChange={(checked) => (
                                                    setSelectedTodos(checked ? todos.filter((todo) => todo.completed != "completed").map((todo) => todo.id.toString()) : [])
                                                )}

                                            />
                                        </TableHead>

                                        <TableHead>
                                            <div className="max-w-[250px]">
                                                {
                                                    selectedTodos.length > 0 ? (

                                                        <div className="flex items-center gap-3">
                                                            <Button variant={"success"}
                                                                onClick={() => makeCompelete()}
                                                                type="button"
                                                                className="flex items-center gap-1 h-auto py-1">
                                                                <TicketCheckIcon size={18} />
                                                                Mark as Complete
                                                            </Button>
                                                            {/* {
                                                            (todos.filter((todo) => todo.completed == "incompleted") && todos.every((eve) => selectedTodos.includes(eve.id))) && (
                                                                <button
                                                                    onClick={() => makeCompelete({ type: "incompleted" })}
                                                                    type="button"
                                                                    className="flex text-red-500 items-center gap-2 cursor-pointer">
                                                                    <TicketXIcon size={18} />
                                                                    Mark as Incomplete
                                                                </button>
                                                            )
                                                        } */}
                                                            <Button onClick={hanldeGroupMaking} className="flex items-center gap-1 h-auto py-1">
                                                                Assign a group <InfoIcon size={16} />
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
                                        <TableHead className="text-center">Priority</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="text-center">Created by</TableHead>
                                        <TableHead className="text-center">Shared with</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                        <TableHead className="text-center  px-5">
                                            Actions
                                        </TableHead>

                                    </TableRow>
                                </TableHeader>

                                <TableBody>

                                    {
                                        loading ? (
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
                                            todos.map((todo) => (

                                                <TableRow
                                                    key={todo.id}
                                                    data-state={
                                                        selectedTodos.includes(String(todo.id)) ? "selected" : undefined
                                                    }
                                                >

                                                    <TableCell className="px-5">
                                                        <Checkbox
                                                            disabled={todo.completed == "completed"}
                                                            className={`${todo.completed != "completed" ? "cursor-pointer" : "cursor-not-allowed"} w-5 h-5 border border-violet-400 ${todo.completed == "completed" ? "data-checked:border-yellow-500 data-checked:bg-yellow-500" : ""}`}
                                                            aria-label={`Select ${todo.subject}`}
                                                            checked={selectedTodos.includes(String(todo.id)) || todo.completed == "completed"}
                                                            onCheckedChange={(checked) => {
                                                                setSelectedTodos((prev) => checked ? [...prev, String(todo.id)] : prev.filter((id) => id != String(todo.id)))
                                                            }}
                                                        />
                                                    </TableCell>

                                                    <TableCell className=" max-w-62.5">
                                                        <span className={`block truncate select-none ${(selectedTodos.some((sTodo) => sTodo == String(todo.id)) || todo.completed == "completed") && "line-through text-gray-500"} `}>
                                                            {todo.subject}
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
                                                        {todo.shared_users?.length > 0 ? (
                                                            <AvatarGroup className="justify-center" >
                                                                {todo.shared_users.map((user) => (
                                                                    <Avatar key={user.id}>
                                                                        <AvatarImage
                                                                            src="https://github.com/shadcn.png"
                                                                            alt="Shared user"
                                                                        />
                                                                        <AvatarFallback>
                                                                            CN
                                                                        </AvatarFallback>
                                                                    </Avatar>
                                                                ))}
                                                            </AvatarGroup>
                                                        ) : (
                                                            <div className="text-xs text-center text-muted-foreground">
                                                                —
                                                            </div>
                                                        )}
                                                    </TableCell>

                                                    <TableCell>
                                                        <div className="flex justify-center">
                                                            <Badge className="text-xs mx-auto font-normal capitalize" variant={
                                                                todo.completed == "incompleted" ? "destructive" : todo.completed == "completed" ? "success" : todo.completed == "progress" ? "secondary" : "default"
                                                            }>
                                                                {todo.completed}
                                                            </Badge>
                                                        </div>
                                                    </TableCell>

                                                    <TableCell>
                                                        <div className="flex items-center justify-center gap-1">

                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label="Edit task"
                                                            >
                                                                <Link href={`/todos/${todo.id}/view`}>
                                                                    <EyeIcon size={17} />
                                                                </Link>
                                                            </Button>
                                                            {
                                                                todo.isOwner && (
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        aria-label="Edit task"
                                                                    >
                                                                        <Link href={`/todos/${todo.id}/edit`}>
                                                                            <Pencil size={17} />
                                                                        </Link>
                                                                    </Button>
                                                                )
                                                            }

                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label="Delete task"
                                                                onClick={() => handleDeleteTodo(String(todo.id))}
                                                                className="text-red-500 hover:bg-red-50 hover:text-red-600"
                                                            >
                                                                <Trash2 size={17} />
                                                            </Button>

                                                        </div>
                                                    </TableCell>

                                                </TableRow>
                                            ))
                                        ) : (

                                            <TableRow>
                                                <TableCell
                                                    colSpan={8}
                                                    className="h-24 text-center text-muted-foreground"
                                                >
                                                    No tasks found.
                                                </TableCell>
                                            </TableRow>

                                        )}
                                </TableBody>
                            </Table>

                        </div>

                    </CardContent >
                </Card >
                <div className=" mt-5  ">
                    <Pagination>
                        <PaginationContent>
                            <PaginationItem>
                                <PaginationPrevious href="#" />
                            </PaginationItem>
                            <PaginationItem>
                                <PaginationLink href="#">1</PaginationLink>
                            </PaginationItem>
                            <PaginationItem>
                                <PaginationLink href="#" isActive>
                                    2
                                </PaginationLink>
                            </PaginationItem>
                            <PaginationItem>
                                <PaginationLink href="#">3</PaginationLink>
                            </PaginationItem>
                            <PaginationItem>
                                <PaginationEllipsis />
                            </PaginationItem>
                            <PaginationItem>
                                <PaginationNext href="#" />
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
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
    );
}