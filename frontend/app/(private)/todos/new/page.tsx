"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import { Card, CardContent } from "@/components/ui/card";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import UserChip from "@/components/user-chip";
import { Field, FieldError, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { AddTodoInput, AddTodoValues } from "@/lib/validation/todo.schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import API from "@/lib/api/API";

export default function AddTodoPage() {

    const { control, handleSubmit } = useForm<AddTodoInput, unknown, AddTodoValues>({
        defaultValues: {
            subject: "",
            description: {
                type: "doc",
                content: []
            },
            shared_with: [],
            priority: 1
        }
    });

    const AddTodoSubmitForm = async (data: AddTodoValues) => {
        console.log(data)

        try {
            let response = await API.post(`todos/create`, data);
            console.log(response)
        } catch (err) {
            console.log(err)
        }
    }
    const users = [
        { id: 1, name: "Arif" },
        { id: 2, name: "Rahul" },
        { id: 3, name: "John" },
    ];
    return (
        <div className="p-8">

            {/* Header */}
            <div className="mb-8">

                <h1 className="text-2xl font-bold">Create New Task</h1>

                <p className="mt-1 text-sm text-slate-500">
                    Add a new task and keep your work organized.
                </p>
            </div>

            {/* Form */}
            <Card className="  border shadow-sm">
                <CardContent className="p-6 sm:p-8">
                    <form noValidate onSubmit={handleSubmit(AddTodoSubmitForm)} className="space-y-6">

                        <FieldSet className="space-y-5">
                            <FieldGroup>

                                <Controller
                                    name="subject"
                                    control={control}
                                    render={({ field, fieldState }) => (
                                        <Field>
                                            <FieldLabel>Task Title <span className="text-red-600">*</span></FieldLabel>
                                            <Input
                                                {...field}
                                                id="subject"
                                                placeholder="e.g. Complete dashboard UI"

                                                required
                                            />
                                            <FieldError errors={fieldState.error ? [fieldState.error] : []} />

                                        </Field>
                                    )}
                                />
                                <Controller
                                    name="description"
                                    control={control}

                                    render={({ field, fieldState }) => (

                                        <Field>
                                            <FieldLabel>Description</FieldLabel>
                                            <Suspense fallback="Loading editor...">
                                                <SimpleEditor onChange={field.onChange} />
                                            </Suspense>
                                            <FieldError errors={fieldState.error ? [fieldState.error] : []} />

                                        </Field>
                                    )}

                                />
                                <Controller
                                    name="priority"
                                    control={control}
                                    render={({ field, fieldState }) => (
                                        <Field>
                                            <FieldLabel>Priority <span className="text-red-600">*</span></FieldLabel>
                                            <Input
                                                {...field}
                                                id="title"
                                                placeholder=""
                                                required
                                            />
                                            <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                                        </Field>
                                    )}
                                />

                                <Controller
                                    name="shared_with"
                                    control={control}
                                    render={({ field, fieldState }) => {
                                        const selectedUsers = field.value ?? [];

                                        const handleAddUser = (id: number) => {
                                            if (selectedUsers.some((user) => user.id === id)) {
                                                return;
                                            }

                                            field.onChange([
                                                ...selectedUsers,
                                                {
                                                    id,
                                                    read: true,
                                                    write: false,
                                                },
                                            ]);
                                        };

                                        const handleRemoveUser = (id: number) => {
                                            field.onChange(
                                                selectedUsers.filter((user) => user.id !== id)
                                            );
                                        };

                                        return (
                                            <Field data-invalid={fieldState.invalid}>
                                                <FieldLabel>
                                                    Share with

                                                    <Tooltip>
                                                        <TooltipTrigger type="button">
                                                            <Info
                                                                size={16}
                                                                className="text-violet-500 cursor-pointer"
                                                            />
                                                        </TooltipTrigger>

                                                        <TooltipContent side="top">
                                                            <p>Click the user to remove</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </FieldLabel>

                                                <Select
                                                    value=""
                                                    onValueChange={(value) => {
                                                        if (value) handleAddUser(Number(value));
                                                    }}
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Select users" />
                                                    </SelectTrigger>

                                                    <SelectContent>
                                                        {users.map((user) => (
                                                            <SelectItem
                                                                key={user.id}
                                                                value={String(user.id)}
                                                                disabled={selectedUsers.some((item) => item.id === user.id)}                                                             >
                                                                {user.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>

                                                <div className="flex gap-2 px-2 py-2 min-h-12 items-center flex-wrap border rounded-md">
                                                    {selectedUsers.map((user) => {
                                                        const selectedUser = users.find((item) => item.id === user.id);

                                                        return (
                                                            <button
                                                                key={user.id}
                                                                type="button"
                                                                className="cursor-pointer"
                                                                onClick={() => handleRemoveUser(user.id)}
                                                            >
                                                                <UserChip name={selectedUser?.name ?? "Unknown"} />
                                                            </button>
                                                        );
                                                    })}

                                                    {selectedUsers.length === 0 && (
                                                        <span className="text-sm text-muted-foreground">
                                                            No users selected
                                                        </span>
                                                    )}
                                                </div>

                                                <FieldError
                                                    errors={fieldState.error ? [fieldState.error] : []}
                                                />
                                            </Field>
                                        );
                                    }}
                                />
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
                            </FieldGroup>
                        </FieldSet>
                    </form>
                </CardContent>
            </Card>

        </div >
    );
}