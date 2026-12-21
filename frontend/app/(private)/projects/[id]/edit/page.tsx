"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { IndianRupee, FolderPlus } from "lucide-react";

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

export default function AddProjectPage() {

    const router = useRouter();
    const { id } = useParams<{ id: string }>();
    const [loading, setLoading] = useState(false);

    const { control, handleSubmit, formState, setError, reset } = useForm<AddProjectValues>({
        resolver: zodResolver(addProjectSchema),
        defaultValues: {
            title: "",
            description: "",
            budget: "",
            startDate: "",
            endDate: "",
            status: false
        }
    });

    useEffect(() => {


        async function fetchProject() {
            setLoading(true)
            try {
                const response = await API.get(`/projects/${id}`)
                if (response.data.success) {
                    const project = response.data.data;
                    reset({
                        title: project.title,
                        description: project.description,
                        budget: project.budget,
                        status: project.status,
                        startDate: moment(project.startDate).format("YYYY-MM-DD"),
                        endDate: moment(project.endDate).format("YYYY-MM-DD")
                    })
                }
            } catch (err) {
                router.back()
            } finally {
                setLoading(false)
            }
        }
        fetchProject();
    }, [])

    const addProjectSubmitForm = async (data: AddProjectValues) => {
        try {

            const payload = {
                ...data,
                startDate: new Date(data.startDate).toISOString(),
                endDate: new Date(data.endDate).toISOString()
            };

            const response = await API.post("/projects/create", payload);

            if (response.data?.success) {
                toast.success(response.data?.message || "Project created successfully");
                reset();
                router.push("/projects");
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

                    toast.error(
                        err.response?.data?.message ||
                        "Failed to create project"
                    );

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
                    {
                        loading && <FullScreenLoader />
                    }
                    <form onSubmit={handleSubmit(addProjectSubmitForm)} className="space-y-6">

                        <FieldSet>
                            <FieldGroup>
                                <Controller
                                    name="title"
                                    control={control}
                                    render={({ field, fieldState }) => (

                                        <Field data-invalid={fieldState.invalid}>

                                            <FieldLabel htmlFor="title">
                                                Project Title
                                                <span className="text-red-600">
                                                    *
                                                </span>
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

                                {/* Description */}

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

                                {/* Budget and Status */}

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

                                {/* Project Timeline */}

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

                                </div>

                                {/* Form Actions */}

                                <div className="flex justify-end gap-3
                                      pt-6">

                                    <Button type="button" variant="outline" disabled={formState.isSubmitting} onClick={() => router.push("/dashboard/projects")}>
                                        Cancel
                                    </Button>

                                    <Button type="submit" disabled={formState.isSubmitting} className="bg-violet-600 font-semibold text-white hover:bg-violet-700"                                    >

                                        {formState.isSubmitting && (
                                            <Spinner />
                                        )}

                                        {formState.isSubmitting
                                            ? "Creating Project..."
                                            : "Create Project"}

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