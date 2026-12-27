"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { Info, Paperclip, Plus } from "lucide-react";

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
import { AddTodoInput, addTodoSchema, AddTodoValues, MAX_FILES } from "@/lib/validation/todo.schema";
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

import { Check, X, ChevronsUpDown } from "lucide-react";
import API from "@/lib/api/API";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { AxiosError, isAxiosError } from "axios";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ACCEPTED_FILE_TYPES, ProjectInit } from "@/types/global";
import { file } from "zod";
import { JSONContent } from "@tiptap/core";
import useDebounce from "@/components/debounced-search";
export default function AddTodoPage() {

    const newURL = useSearchParams();
    const projectID = newURL.get("id");

    const [open, setOpen] = useState(false);
    const [users, setUser] = useState([]);
    const [projects, setProjects] = useState<Pick<ProjectInit, "id" | "title">[]>([]);
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false);

    const { control, handleSubmit, formState, setError, clearErrors, reset, setValue, getValues } = useForm<AddTodoValues>({
        resolver: zodResolver(addTodoSchema),
        defaultValues: {
            subject: "",
            project_id: projectID ?? "",
            description: {
                type: "doc",
                content: []
            },
            shared_with: [],
            priority: 1,
            attachment: []
        }
    });

    const debouncedSearch = useDebounce(search, 400)

    useEffect(() => {

        const fetchInitData = async () => {
            setLoading(true)

            try {
                const [userResponse, projectResponse] = await Promise.all([
                    API.get(`/members/share`, {
                        params: {
                            search: debouncedSearch
                        }
                    }),
                    API.get(`/projects`, {

                    }),
                ])

                if (userResponse.data.success) {
                    setUser(userResponse.data?.data)
                }

                if (projectResponse.data.success) {
                    setProjects(projectResponse.data?.data);
                }
            } catch (err: unknown) {
                toast.error(err?.response.data.message);

            } finally {
                setLoading(false)
            }
        }
        fetchInitData()
    }, [debouncedSearch])

    useEffect(() => {
        if (projectID) {
            setValue("project_id", projectID, {
                shouldValidate: true,
                shouldDirty: true,
            });
        }
    }, [projectID, setValue]);

    function collectEditorImageUrls(node: JSONContent, urls = new Set<string>(),): Set<string> {

        const src = node.attrs?.src;
        if (node.type === "image" && typeof src === "string" && src.startsWith("blob:")) {
            urls.add(src);
        }
        for (const child of node.content ?? []) {
            collectEditorImageUrls(child, urls);
        }
        return urls;
    }
    const AddTodoSubmitForm = async (data: AddTodoValues) => {

        try {
            const { attachment, ...rest } = data;

            const formdata = new FormData();
            Object.entries(rest).forEach(([key, value]) => {
                if (value === undefined || value === null) return;
                formdata.append(key, typeof value === "object" ? JSON.stringify(value) : String(value));
            });
            attachment.forEach((file) => {
                formdata.append("attachment", file);
            });

            const editorImageUrls = rest.description ? [...collectEditorImageUrls(rest.description)] : []
            const extensionByMime: Record<string, string> = {
                "image/png": "png",
                "image/jpeg": "jpg",
                "image/webp": "webp",
            };

            for (const [index, previewUrl] of editorImageUrls.entries()) {
                const preview = await fetch(previewUrl);

                const image = await preview.blob();
                const extension = extensionByMime[image.type]
                if (!extension) {
                    throw new Error(`Unsupported editor image type: ${image.type || "unknown"}`);
                }
                formdata.append("editor_images", image, `editor-attachments-${index}.${extension}`)
            }

            if (editorImageUrls.length) {
                formdata.append("editor_image_urls", JSON.stringify(editorImageUrls));
            }

            const response = await API.post(`/tasks/create`, formdata, {
                onUploadProgress(progressEvent) {
                    console.log(progressEvent)
                },
            });

            if (response.data?.success) {
                toast.success(response.data?.message);
                reset({
                    description: {
                        type: "doc",
                        content: []
                    },
                });
            }
        } catch (err: unknown) {
            if (isAxiosError(err)) {

                if (err?.response?.data.errors) {
                    Object.entries(err.response.data.errors).forEach(([key, msg]) => {
                        setError(key as keyof AddTodoValues, {
                            type: "server",
                            message: String(msg)
                        })
                    })
                } else {
                    toast.error(err?.response?.data.message);
                }
            } else {
                toast.error("Something went wrong");
            }
        }
    }

    const onInvalid = (errors: FieldErrors<AddTodoValues>) => {
        console.log("ERRORS:", errors);
    };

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
            <Card className="">
                <CardContent className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit(AddTodoSubmitForm, onInvalid)} className="space-y-6">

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
                                        name="project_id"
                                        control={control}
                                        render={({ field, fieldState }) => {

                                            const selectedTitle = projects.find((project) => project.id == field.value)

                                            return (
                                                <Field>
                                                    <FieldLabel>
                                                        Project Title <span className="text-red-600">*</span>
                                                    </FieldLabel>

                                                    <Select
                                                        value={field.value ?? ""}
                                                        onValueChange={field.onChange}
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder="Select a project">
                                                                {loading ? <Spinner className="text-violet-600 mx-auto" /> : selectedTitle?.title}
                                                            </SelectValue>
                                                        </SelectTrigger>

                                                        <SelectContent>
                                                            {projects.map((project) => (
                                                                <SelectItem
                                                                    key={project.id}
                                                                    value={project.id}
                                                                >
                                                                    {project.title}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>

                                                    {fieldState.error && (
                                                        <FieldError>
                                                            {fieldState.error.message}
                                                        </FieldError>
                                                    )}
                                                </Field>
                                            )
                                        }}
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
                                                                    <CommandInput placeholder="Search users..." value={search} onValueChange={setSearch} />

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
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor={field.name}>
                                                Attachments ({field.value.length}/{MAX_FILES})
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
                                                onChange={(e) => {
                                                    const files = Array.from(e.target.files ?? []);
                                                    const uniqueFiles: File[] = [];
                                                    let duplicateCount = 0;

                                                    for (const file of files) {
                                                        const isDuplicate = [...field.value, ...uniqueFiles].some((existingFile) => existingFile.name === file.name &&
                                                            existingFile.size === file.size);

                                                        if (isDuplicate) {
                                                            duplicateCount++;
                                                            continue;
                                                        }

                                                        uniqueFiles.push(file);
                                                    }
                                                    const remainingFiles = Math.max(0, MAX_FILES - field.value.length);
                                                    const acceptedFiles = uniqueFiles.slice(0, remainingFiles);
                                                    const rejectedCount = uniqueFiles.length - acceptedFiles.length;

                                                    clearErrors("attachment");

                                                    field.onChange([
                                                        ...field.value,
                                                        ...acceptedFiles
                                                    ]);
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
                                                Maximum 5 files. Up to 5 MB per file.
                                            </p>

                                            <div className="space-y-2">
                                                {field.value.map((file, index) => (
                                                    <div key={`${file.name}-${index}`} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <Paperclip size={18} className="shrink-0 text-violet-600" />
                                                            <div className="min-w-0">
                                                                <p className="truncate text-sm font-medium">
                                                                    {file.name}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <Button type="button" variant="ghost" size="icon"
                                                            onClick={() => {
                                                                field.onChange(field.value.filter((_, i) => i !== index));
                                                            }}>
                                                            <X size={16} />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                            {fieldState.invalid && (<FieldError errors={[fieldState.error]} />)}
                                        </Field>
                                    )}
                                />
                                <div className="flex justify-end gap-3 pt-6">
                                    <Button variant="outline" >
                                        Cancel
                                    </Button>

                                    <Button
                                        type="submit"
                                        disabled={formState.isSubmitting}
                                        className={`bg-violet-600 font-semibold text-white hover:bg-violet-700 ${formState.isSubmitting ? "bg-violet-500" : ""}`}
                                    >
                                        {
                                            formState.isSubmitting && <Spinner />
                                        }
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