"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { Info, Paperclip, Plus, X } from "lucide-react";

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
import { Controller, FieldErrors, useForm } from "react-hook-form";
import { AddTodoValues, editTaskSchema, EditTaskValues, MAX_FILES } from "@/lib/validation/todo.schema";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";

import { Check } from "lucide-react";
import API from "@/lib/api/API";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { ACCEPTED_FILE_TYPES, EditTodos } from "@/types/global";
import { FullScreenLoader } from "@/components/fullScreenLoader";
import { Badge } from "@/components/ui/badge";

interface edtiAttachment {
    id: string;
    url: string;
    title: string;
}
export default function EditTodoPage() {
    const [existingAttachments, setExistingsAttachment] = useState<edtiAttachment[]>([]);

    const params = useParams();
    const { id } = params;
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [users, setUser] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("arif")
    const [removedAttachments, setRemovedAttachments] = useState<string[]>([]);

    const { control, handleSubmit, formState, clearErrors, setError, reset } = useForm<EditTaskValues & { project_title: string }>({
        resolver: zodResolver(editTaskSchema),
        defaultValues: {
            subject: "",
            project_title: "",
            description: {
                type: "doc",
                content: []
            },
            shared_with: [],
            priority: 1,
            attachment: []
        }
    });

    useEffect(() => {
        const getTodo = async () => {
            try {
                setLoading(true);
                const [userResponse, taskResponse] = await Promise.all([
                    API.get(`/members/share`, {
                        params: {
                            search
                        }
                    }),
                    API.get(`/tasks/${id}`)
                ])


                if (userResponse.data.success) {
                    setUser(userResponse.data?.data)
                }
                if (taskResponse.data.success) {
                    const data = taskResponse.data.data;
                    setExistingsAttachment(
                        (data?.task_attachments ?? []).map((attachment: edtiAttachment) => ({
                            id: attachment.id,
                            url: attachment.url,
                            title: attachment.title
                        }))
                    );
                    reset({
                        subject: data.subject,
                        description: data.description,
                        priority: data.priority,
                        project_title: data.project_title,
                        shared_with: data.shared_with.map((user) => ({
                            id: user.id,
                            name: user.name
                        })),
                    });
                }
            } catch (err) {
                console.error(err);
                toast.error("Unable to load todo");
            } finally {
                setLoading(false);
            }
        };

        if (id) getTodo();
    }, [id, reset]);


    const EditTodoSubmitForm = async (data: AddTodoValues) => {

        try {
            const payload = Object.fromEntries(Object.entries(data).filter(([key]) => formState.dirtyFields[key as keyof EditTaskValues],),) as Partial<EditTaskValues>;

            const { attachment, ...rest } = payload;
            const formdata = new FormData();

            for (const [key, value] of Object.entries(rest)) {
                if (value === undefined || value === null) continue;
                formdata.append(key, typeof value === "object" ? JSON.stringify(value) : String(value),);
            }
            for (const file of attachment ?? []) {
                formdata.append("attachment", file);
            }
            if (removedAttachments.length > 0) {
                formdata.append("removed_attachments", JSON.stringify(removedAttachments));
            }
            if (formdata.keys().next().done) return;



            const response = await API.patch(`/tasks/${id}/edit`, formdata);
            console.log(response.data)
            if (response.data?.success) {
                toast.success(response.data?.message);
                // router.back();
            }
        } catch (err) {
            if (err?.response?.data.errors) {
                Object.entries(err.response.data.errors).forEach(([key, msg]) => {
                    setError(key, {
                        type: "server",
                        message: msg
                    })
                })
            } else {
                toast.error(err?.response.data.message);

            }
        }
    }

    const onInvalid = (errors: FieldErrors<AddTodoValues>) => {
        console.log("ERRORS:", errors);
    };

    if (loading) {
        return <FullScreenLoader />
    }
    const hasChanges = formState.isDirty || removedAttachments.length > 0;

    return (
        <div className="p-8">

            {/* Header */}
            <div className="mb-8">

                <h1 className="text-2xl font-bold">Update Your Task</h1>

                <p className="mt-1 text-sm text-slate-500">
                    Add a new task and keep your work organized.
                </p>
            </div>

            {/* Form */}
            <Card className="  border shadow-sm">
                <CardContent className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit(EditTodoSubmitForm, onInvalid)} className="space-y-6">

                        <FieldSet className="space-y-5">
                            <FieldGroup>
                                <div className="grid gap-3 grid-cols-2">
                                    <Controller
                                        name="subject"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <Field>
                                                <FieldLabel>Task Title <span className="text-red-600">*</span></FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="subject"
                                                    placeholder="e.g. Complete dashboard UI" />
                                                {fieldState.error && (
                                                    <FieldError>{fieldState.error.message}</FieldError>
                                                )}
                                            </Field>
                                        )}
                                    />
                                    <Controller
                                        name="project_title"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <Field data-invalid={fieldState.invalid}>
                                                <FieldLabel htmlFor="project_title">
                                                    Project Title
                                                </FieldLabel>

                                                <Input
                                                    {...field}
                                                    id="project_title"
                                                    placeholder="Project title"
                                                    aria-invalid={fieldState.invalid}
                                                    readOnly
                                                    className="bg-muted select-none pointer-events-none"
                                                />

                                                {fieldState.invalid && (
                                                    <FieldError errors={[fieldState.error]} />
                                                )}
                                            </Field>
                                        )}
                                    />
                                </div>
                                <Controller
                                    name="description"
                                    control={control}
                                    render={({ field, fieldState }) => (
                                        <Field>
                                            <FieldLabel>Description</FieldLabel>
                                            <Suspense fallback="Loading editor...">
                                                <SimpleEditor value={field.value} onChange={field.onChange} />
                                            </Suspense>
                                            {fieldState.error && (
                                                <FieldError>{fieldState.error.message}</FieldError>
                                            )}
                                        </Field>
                                    )}

                                />
                                <div className="grid md:grid-cols-2 gap-3">
                                    <Controller
                                        name="priority"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <Field>
                                                <FieldLabel>Priority <span className="text-red-600">*</span></FieldLabel>
                                                <Input
                                                    {...field}
                                                    type="number"
                                                    value={field.value ?? ""}
                                                    onChange={(e) => {
                                                        const value = e.target.value;
                                                        field.onChange(value === "" ? undefined : Number(value));
                                                    }}
                                                    id="priority"
                                                />
                                                {fieldState.error && (
                                                    <FieldError>{fieldState.error.message}</FieldError>
                                                )}
                                            </Field>
                                        )}
                                    />
                                    <Controller
                                        name="shared_with"
                                        control={control}
                                        render={({ field, fieldState }) => {
                                            const selectedUsers = field.value ?? [];

                                            const handleAddUser = (id: number) => {


                                                field.onChange([
                                                    {
                                                        id
                                                    },
                                                ]);
                                                setOpen(false)
                                            };

                                            const handleRemoveUser = (id: number) => {
                                                field.onChange(selectedUsers.filter((user) => user.id !== id));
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
                                                            <TooltipContent>
                                                                <p>Select users who can access this todo.</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </FieldLabel>

                                                    <div className="flex flex-wrap items-center gap-2 min-h-12 rounded-md border p-2">

                                                        {selectedUsers.map((user) => {
                                                            const selectedUser = users.find((item) => item.id === user.id);
                                                            return (
                                                                <button
                                                                    key={user.id}
                                                                    type="button"
                                                                    onClick={() => handleRemoveUser(user.id)}
                                                                    className="cursor-pointer"
                                                                    aria-label={`Remove ${selectedUser?.first_name ?? "Unknown"}`}
                                                                >
                                                                    <UserChip
                                                                        name={selectedUser?.first_name ?? "Unknown"}
                                                                    />
                                                                </button>
                                                            );
                                                        })}


                                                        <Popover open={open} onOpenChange={setOpen}>
                                                            <PopoverTrigger className={'flex items-center gap-2 text-gray-500 flex-1 cursor-pointer'}>
                                                                <Plus size={16} className="text-violet-600" /> Add users
                                                            </PopoverTrigger>
                                                            <PopoverContent
                                                                className="w-100 p-0"
                                                                align="start"
                                                            >
                                                                <Command>
                                                                    <CommandInput placeholder="Search users..." />

                                                                    <div className="py-2">
                                                                        {loading ? (<Spinner className="text-violet-500 mx-auto" />) : (
                                                                            <CommandList>
                                                                                <CommandEmpty>
                                                                                    No users found.
                                                                                </CommandEmpty>
                                                                                <CommandGroup heading="Available users">
                                                                                    {users.map((user) => {
                                                                                        const isSelected = selectedUsers.some((item) => item.id === user.id);

                                                                                        return (
                                                                                            <CommandItem
                                                                                                className="w-full"
                                                                                                key={user.id}
                                                                                                value={user.first_name}
                                                                                                disabled={isSelected}
                                                                                                onSelect={() => {
                                                                                                    handleAddUser(user.id);
                                                                                                }}
                                                                                            >
                                                                                                <span>{user.first_name}</span>

                                                                                                {isSelected && (
                                                                                                    <Check
                                                                                                        size={16}
                                                                                                        className="ml-auto"
                                                                                                    />
                                                                                                )}
                                                                                            </CommandItem>
                                                                                        );
                                                                                    })}
                                                                                </CommandGroup>
                                                                            </CommandList>
                                                                        )}
                                                                    </div>
                                                                </Command>
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>

                                                    {fieldState.error && (
                                                        <FieldError>{fieldState.error.message}</FieldError>
                                                    )}
                                                </Field>
                                            );
                                        }}
                                    />
                                </div>
                                <Controller
                                    name="attachment"
                                    control={control}
                                    render={({ field, fieldState }) => {

                                        const selectedFiles = field.value ?? [];

                                        const totalFiles = existingAttachments.length + selectedFiles.length;

                                        return (
                                            <Field data-invalid={fieldState.invalid}>

                                                <FieldLabel htmlFor={field.name}>
                                                    Attachments ({totalFiles}/{MAX_FILES})
                                                </FieldLabel>

                                                <Input
                                                    id={field.name}
                                                    name={field.name}
                                                    type="file"
                                                    multiple
                                                    ref={field.ref}
                                                    onBlur={field.onBlur}
                                                    aria-invalid={fieldState.invalid}
                                                    accept={ACCEPTED_FILE_TYPES}
                                                    disabled={totalFiles >= MAX_FILES}
                                                    onChange={(e) => {

                                                        const files = Array.from(e.target.files ?? []);
                                                        const uniqueFiles: File[] = [];
                                                        let duplicateCount = 0;

                                                        for (const file of files) {
                                                            const isDuplicate = [...selectedFiles, ...uniqueFiles].some((existingFile) =>
                                                                existingFile.name === file.name &&
                                                                existingFile.size === file.size
                                                            );
                                                            if (isDuplicate) {
                                                                duplicateCount++;
                                                                continue;
                                                            }
                                                            uniqueFiles.push(file);
                                                        }

                                                        const remainingFiles = Math.max(0, MAX_FILES - totalFiles);
                                                        const acceptedFiles = uniqueFiles.slice(0, remainingFiles);
                                                        const rejectedCount = uniqueFiles.length - acceptedFiles.length;

                                                        clearErrors("attachment");
                                                        field.onChange([...selectedFiles, ...acceptedFiles]);

                                                        const errors: string[] = [];
                                                        if (duplicateCount > 0) {
                                                            errors.push(`${duplicateCount} duplicate file(s) skipped.`);
                                                        }

                                                        if (rejectedCount > 0) {
                                                            errors.push(`Maximum ${MAX_FILES} files allowed. ${rejectedCount} file(s) were not added.`);
                                                        }

                                                        if (errors.length > 0) {
                                                            setError("attachment", {
                                                                type: "manual",
                                                                message: errors.join(" ")
                                                            });
                                                        }
                                                        e.target.value = "";
                                                    }}
                                                />

                                                <p className="text-xs text-muted-foreground">
                                                    Maximum {MAX_FILES} files. Up to 5 MB per file.
                                                </p>

                                                <div className="space-y-2">

                                                    {existingAttachments.map((file) => (
                                                        <div key={file.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                <Paperclip size={18} className="shrink-0 text-violet-600" />
                                                                <div className="min-w-0">
                                                                    <a href={`${process.env.NEXT_PUBLIC_SERVER}${file.url}`}
                                                                        target="_blank" rel="noopener noreferrer" className="block truncate text-sm font-medium hover:underline">
                                                                        {file.title}
                                                                    </a>
                                                                    <Badge variant={"success"}>Already uploaded</Badge>
                                                                </div>
                                                            </div>

                                                            <Button
                                                                type="button" variant="ghost" size="icon" aria-label={`Remove ${file.title}`}
                                                                onClick={() => {
                                                                    setRemovedAttachments((prev) => [...prev, file.id]);
                                                                    setExistingsAttachment((prev) => prev.filter((item) => item.id !== file.id));
                                                                    clearErrors("attachment");
                                                                }}>
                                                                <X size={16} />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                    {selectedFiles.map((file, index) => (
                                                        <div key={`${file.name}-${index}`} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                <Paperclip size={18} className="shrink-0 text-violet-600" />
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-sm font-medium">
                                                                        {file.name}
                                                                    </p>
                                                                    <Badge variant={"secondary"}>New</Badge>
                                                                </div>
                                                            </div>

                                                            <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${file.name}`}
                                                                onClick={() => {
                                                                    field.onChange(
                                                                        selectedFiles.filter(
                                                                            (_, i) => i !== index
                                                                        )
                                                                    );
                                                                    clearErrors("attachment");
                                                                }}
                                                            >
                                                                <X size={16} />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>

                                                {fieldState.invalid && (
                                                    <FieldError errors={[fieldState.error]} />
                                                )}

                                            </Field>
                                        );
                                    }}
                                />
                                <div className="flex justify-end gap-3 pt-6">
                                    <Button variant="outline" >
                                        <Link href="/dashboard/tasks">
                                            Cancel
                                        </Link>
                                    </Button>

                                    <Button type="submit" disabled={formState.isSubmitting || !hasChanges} className="bg-violet-600 font-semibold text-white hover:bg-violet-700 disabled:bg-gray-700">
                                        {formState.isSubmitting && <Spinner />}
                                        Update Task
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