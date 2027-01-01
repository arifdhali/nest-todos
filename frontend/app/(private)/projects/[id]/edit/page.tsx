"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { IndianRupee, FolderPlus, Paperclip } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";

import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
    FieldDescription
} from "@/components/ui/field";

import {
    addProjectSchema,
    AddProjectValues
} from "@/lib/validation/project.schema";

import API from "@/lib/api/API";
import { useEffect, useState } from "react";
import { FullScreenLoader } from "@/components/fullScreenLoader";
import moment from "moment";
import { ACCEPTED_FILE_TYPES } from "@/types/global";

export default function AddProjectPage() {

    const router = useRouter();
    const { id } = useParams<{ id: string }>();
    const [loading, setLoading] = useState(true);
    const [existingAttachment, setExistingAttachment] = useState<{ url: string; title: string } | null>(null);
    const { control, handleSubmit, formState, setError, reset } = useForm<AddProjectValues>({
        resolver: zodResolver(addProjectSchema),
        defaultValues: {
            title: "",
            description: "",
            budget: "",
            startDate: "",
            endDate: "",
            status: false,
            attachment: null
        }
    });

    useEffect(() => {
        async function fetchProject() {
            try {
                const response = await API.get(`/projects/${id}`)
                if (response.data.success) {
                    const project = response.data.data;
                    setExistingAttachment({
                        url: project.attachment_url ?? null,
                        title: project.attachment_name
                    });
                    reset({
                        title: project.title,
                        description: project.description,
                        budget: project.budget,
                        status: project.status,
                        startDate: moment(project.startDate).format("YYYY-MM-DD"),
                        endDate: moment(project.endDate).format("YYYY-MM-DD"),
                        attachment: null
                    })
                }
            } catch (err) {
                toast.error("Something went wrong. Please try again")
            } finally {
                setLoading(false)
            }
        }
        fetchProject();
    }, [id, reset, router])

    const editProjectSubmitForm = async (data: AddProjectValues) => {
        try {
            const { attachment, ...rest } = data;

            const payload = {
                ...rest,
                startDate: new Date(data.startDate).toISOString(),
                endDate: new Date(data.endDate).toISOString()
            };
            const formdata = new FormData();

            Object.entries(payload).forEach(([key, value]) => {
                formdata.append(key, String(value))
            })
            if (attachment) {
                formdata.append("attachment", attachment)
            }
            console.log(formdata)
            const response = await API.patch(`/projects/${id}/update`, formdata);
            if (response.data?.success) {
                toast.success(response.data?.message || "Project updated successfully");
                router.back();
            }

        } catch (err: unknown) {

            if (isAxiosError(err)) {
                const errors = err.response?.data?.errors;
                if (errors && typeof errors === "object") {
                    Object.entries(errors).forEach(([key, message]) => {
                        setError(key as keyof AddProjectValues, {
                            type: "server",
                            message: String(message)
                        });
                    });
                } else {
                    toast.error(err.response?.data?.message || "Failed to create project");
                }
            } else {
                toast.error("Something went wrong");
            }
        }
    };

    return (
        <div className="p-4 md:p-8">
            <div className="mb-8">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-violet-500/10 p-3">
                        <FolderPlus size={24} className="text-violet-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Update your project</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Update your project, define its budget and manage
                            its timeline.
                        </p>
                    </div>
                </div>
            </div>

            <Card className="">
                <CardContent className="p-6 sm:p-8 relative">
                    {loading && <FullScreenLoader />}
                    <form onSubmit={handleSubmit(editProjectSubmitForm)} className="space-y-6">
                        <FieldSet>
                            <FieldGroup>
                                <Controller
                                    name="title"
                                    control={control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="title">
                                                Project Title
                                                <span className="text-red-600">*</span>
                                            </FieldLabel>
                                            <Input
                                                {...field}
                                                id="title"
                                                placeholder="e.g. E-commerce Platform"
                                                aria-invalid={fieldState.invalid}
                                            />
                                            {fieldState.error && (
                                                <FieldError>
                                                    {fieldState.error.message}
                                                </FieldError>
                                            )}
                                        </Field>
                                    )}
                                />
                                <Controller
                                    name="description"
                                    control={control}
                                    render={({ field, fieldState }) => (

                                        <Field data-invalid={fieldState.invalid}>

                                            <FieldLabel htmlFor="description">
                                                Description
                                            </FieldLabel>

                                            <Textarea
                                                {...field}
                                                id="description"
                                                placeholder="Describe the project objectives..."
                                                className="min-h-36 resize-y"
                                                aria-invalid={fieldState.invalid}
                                            />

                                            <FieldDescription>
                                                Briefly describe the project
                                                requirements and objectives.
                                            </FieldDescription>

                                            {fieldState.error && (
                                                <FieldError>
                                                    {fieldState.error.message}
                                                </FieldError>
                                            )}

                                        </Field>

                                    )}
                                />


                                <div className="grid gap-5 md:grid-cols-2">

                                    <Controller
                                        name="budget"
                                        control={control}
                                        render={({ field, fieldState }) => (

                                            <Field data-invalid={fieldState.invalid}>

                                                <FieldLabel htmlFor="budget">
                                                    Project Budget
                                                    <span className="text-red-600">
                                                        *
                                                    </span>
                                                </FieldLabel>

                                                <div className="relative">

                                                    <IndianRupee
                                                        size={16}
                                                        className="absolute left-3 top-1/2
                                                        -translate-y-1/2 text-muted-foreground"
                                                    />

                                                    <Input
                                                        {...field}
                                                        id="budget"
                                                        type="text"
                                                        inputMode="decimal"
                                                        placeholder="0.00"
                                                        className="pl-9"
                                                        aria-invalid={fieldState.invalid}
                                                    />

                                                </div>

                                                {fieldState.error && (
                                                    <FieldError>
                                                        {fieldState.error.message}
                                                    </FieldError>
                                                )}

                                            </Field>

                                        )}
                                    />

                                    <Controller
                                        name="status"
                                        control={control}
                                        render={({ field }) => (

                                            <Field>

                                                <FieldLabel htmlFor="status">
                                                    Project Status
                                                </FieldLabel>

                                                <div className="flex items-center
                                                    justify-between rounded-md border p-3">

                                                    <span className="text-sm font-medium">
                                                        {field.value
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </span>

                                                    <Switch
                                                        id="status"
                                                        className={"cursor-pointer"}
                                                        checked={field.value}
                                                        onCheckedChange={field.onChange}
                                                    />

                                                </div>

                                            </Field>

                                        )}
                                    />

                                </div>


                                <div className="grid gap-5 md:grid-cols-2">

                                    <Controller
                                        name="startDate"
                                        control={control}
                                        render={({ field, fieldState }) => (

                                            <Field data-invalid={fieldState.invalid}>

                                                <FieldLabel htmlFor="startDate">
                                                    Start Date
                                                    <span className="text-red-600">
                                                        *
                                                    </span>
                                                </FieldLabel>

                                                <Input
                                                    {...field}
                                                    id="startDate"
                                                    type="date"
                                                    aria-invalid={fieldState.invalid}
                                                />

                                                {fieldState.error && (
                                                    <FieldError>
                                                        {fieldState.error.message}
                                                    </FieldError>
                                                )}

                                            </Field>

                                        )}
                                    />

                                    <Controller
                                        name="endDate"
                                        control={control}
                                        render={({ field, fieldState }) => (

                                            <Field data-invalid={fieldState.invalid}>

                                                <FieldLabel htmlFor="endDate">
                                                    End Date
                                                    <span className="text-red-600">
                                                        *
                                                    </span>
                                                </FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="endDate"
                                                    type="date"
                                                    aria-invalid={fieldState.invalid}
                                                />

                                                {fieldState.error && (
                                                    <FieldError>
                                                        {fieldState.error.message}
                                                    </FieldError>
                                                )}
                                            </Field>
                                        )}
                                    />

                                    <Controller
                                        name="attachment"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <Field data-invalid={fieldState.invalid}>

                                                <FieldLabel htmlFor={field.name}>
                                                    Attachment
                                                </FieldLabel>

                                                {existingAttachment?.url && (
                                                    <div className="flex items-center gap-3 rounded-md border bg-slate-50 p-3">

                                                        <Paperclip className="size-5 shrink-0 text-violet-600" />

                                                        <a
                                                            href={`${process.env.NEXT_PUBLIC_SERVER}${existingAttachment.url}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="min-w-0 truncate text-sm font-medium hover:underline"
                                                        >
                                                            {existingAttachment.title}
                                                        </a>

                                                        <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                                                            Uploaded
                                                        </span>

                                                    </div>
                                                )}

                                                <Input
                                                    id={field.name}
                                                    name={field.name}
                                                    type="file"
                                                    ref={field.ref}
                                                    onBlur={field.onBlur}
                                                    aria-invalid={fieldState.invalid}
                                                    className="cursor-pointer"
                                                    onChange={(e) =>
                                                        field.onChange(e.target.files?.[0] ?? null)
                                                    }
                                                />

                                                <p className="text-xs text-muted-foreground">
                                                    {existingAttachment?.url
                                                        ? "Select a new file to replace the existing attachment."
                                                        : "Maximum file size: 5 MB."}
                                                </p>

                                                {fieldState.invalid && (
                                                    <FieldError errors={[fieldState.error]} />
                                                )}

                                            </Field>
                                        )}
                                    />

                                </div>

                                {/* Form Actions */}

                                <div className="flex justify-end gap-3 pt-6">
                                    <Button type="button" variant="outline" disabled={formState.isSubmitting} onClick={() => router.push("/dashboard/projects")}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={formState.isSubmitting} className="bg-violet-600 font-semibold text-white hover:bg-violet-700" >
                                        {formState.isSubmitting && (
                                            <Spinner />
                                        )}
                                        {formState.isSubmitting ? "Updating..." : "Update Project"}

                                    </Button>
                                </div>
                            </FieldGroup>
                        </FieldSet>
                    </form>
                </CardContent>

            </Card>

        </div>
    );
}