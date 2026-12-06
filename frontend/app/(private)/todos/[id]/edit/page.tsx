"use client";

import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { Card, CardContent } from "@/components/ui/card";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import UserChip from "@/components/user-chip";
import { notFound } from "next/navigation";
import { todo } from "node:test";
type Props = {
    params: Promise<{
        todo_id: string;
    }>;
};
export default async function EditTodoPage({ params }: Props) {

    let { todo_id } = await params;

    if (!todo_id) {
        notFound()
    }
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();


    };

    return (
        <div className="p-8">

            {/* Header */}
            <div className="mb-8">

                <h1 className="text-2xl font-bold">Edit Your Task</h1>

                <p className="mt-1 text-sm text-slate-500">
                    Update your task and keep your work organized.
                </p>
            </div>

            {/* Form */}
            <Card className="  border shadow-sm">
                <CardContent className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Title */}
                        <div className="space-y-2">
                            <Label htmlFor="title">Task Title<span className="text-red-600">*</span></Label>

                            <Input
                                id="title"
                                placeholder="e.g. Complete dashboard UI"

                                required
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <Label htmlFor="description">Description<span className="text-red-600">*</span></Label>

                            <Suspense fallback="Loading editor...">
                                <SimpleEditor />
                            </Suspense>
                        </div>

                        {/* Priority and Status */}
                        <div className="grid gap-5 sm:grid-cols-2">

                            <div className="space-y-2 w-full">
                                <Label>Priority</Label>

                                <Select
                                    value={"Low"}

                                >
                                    <SelectTrigger className={"w-full"}>
                                        <SelectValue />
                                    </SelectTrigger>

                                    <SelectContent >
                                        <SelectItem value="Low">Low</SelectItem>
                                        <SelectItem value="Medium">Medium</SelectItem>
                                        <SelectItem value="High">High</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Status</Label>

                                <Select

                                >
                                    <SelectTrigger className={"w-full"}>
                                        <SelectValue />
                                    </SelectTrigger>

                                    <SelectContent>
                                        <SelectItem value="Pending">Pending</SelectItem>
                                        <SelectItem value="In Progress">
                                            In Progress
                                        </SelectItem>
                                        <SelectItem value="Completed">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2" >
                                <Label htmlFor="dueDate">Share with

                                    <Tooltip key={"top"}>
                                        <TooltipTrigger>
                                            <Info size={16} className="text-violet-500 cursor-pointer" />
                                        </TooltipTrigger>
                                        <TooltipContent side={"top"} className={"text-center"}>
                                            <p>Click the user to remove </p>
                                        </TooltipContent>
                                    </Tooltip>
                                </Label>
                                <div className=" flex gap-2 px-2  min-h-12  items-center flex-wrap border rounded-md">
                                    {["Arif", "Rahul", "John"].map((name) => (
                                        <UserChip name={name} />

                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="dueDate">Due Date <span className="text-red-600">*</span></Label>

                                <div className="relative">
                                    <CalendarDays
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <Input
                                        id="dueDate"
                                        type="date"

                                        className="pl-10"
                                    />
                                </div>
                            </div>


                        </div>


                        {/* Actions */}
                        <div className="flex justify-end gap-3 pt-6">
                            <Button variant="outline" >
                                <Link href="/dashboard/todos">
                                    Cancel
                                </Link>
                            </Button>

                            <Button
                                type="submit"
                                className="bg-violet-600 hover:bg-violet-700"
                            >
                                Create Task
                            </Button>
                        </div>

                    </form>
                </CardContent>
            </Card>

        </div>
    );
}