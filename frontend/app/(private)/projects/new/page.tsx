"use client";

import { useRouter } from "next/navigation";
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
import moment from "moment";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useEffect, useState } from "react";
import { ACCEPTED_FILE_TYPES } from "@/types/global";

export default function AddProjectPage() {

    const router = useRouter();


    const {
        control, handleSubmit, formState, setError, reset, watch } = useForm<AddProjectValues>({
            resolver: zodResolver(addProjectSchema),
            defaultValues: {
                title: "",
                description: "",
                budget: "",
                startDate: moment(new Date()).format("YYYY-MM-DD"),
                endDate: moment(new Date()).format("YYYY-MM-DD"),
                status: false,
                attachment: null
            }
        });

    const addProjectSubmitForm = async (data: AddProjectValues) => {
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
            const response = await API.post("/projects/create", formdata);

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
                    toast.error(err.response?.data?.message || "Failed to create project");
                }
            } else {
                toast.error("Something went wrong");
            }
        }
    }
    const [open, setOpen] = useState({
        startDate: false,
        endDate: false
    })
    const [today, setToday] = useState<Date>();
    useEffect(() => {
        setToday(new Date());
    }, []);
    const startDate = watch("startDate");

    return (
        <div className="p-4 md:p-8">

            <div className="mb-8">

                <div className="flex items-center gap-3">

                    <div className="rounded-lg bg-violet-500/10 p-3">
                        <FolderPlus
                            size={24}
                            className="text-violet-600"
                        />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold">
                            Create New Project
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Create a project, define its budget and manage
                            its timeline.
                        </p>
                    </div>

                </div>

            </div>

            <Card className="">
                <CardContent className="p-6 sm:p-8">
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
                                        render={({ field, fieldState }) => (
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
                                                {fieldState.error && (<FieldError> {fieldState.error.message}</FieldError>)}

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

                                                <FieldLabel htmlFor="startDate">Start Date<span className="text-red-600">*</span></FieldLabel>
                                                <Popover open={open.startDate} onOpenChange={(open) => setOpen((prev) => ({ ...prev, startDate: open }))}>
                                                    <PopoverTrigger render={<Button variant="outline" id="date" className="justify-start font-normal bg-slate-50">{field.value ? moment(field.value).format("DD/MM/YYYY") : "Select date"}</Button>} />
                                                    <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                                                        <Calendar
                                                            {...field}
                                                            mode="single"
                                                            selected={field.value ? new Date(field.value) : undefined}
                                                            captionLayout="dropdown"
                                                            startMonth={new Date(new Date().getFullYear(), new Date().getMonth())}
                                                            endMonth={new Date(new Date().getFullYear() + 10, 11)}
                                                            disabled={today ? { before: today } : undefined}
                                                            onSelect={(date) => {
                                                                field.onChange(
                                                                    date ? moment(date).format("YYYY-MM-DD") : null
                                                                )
                                                                setOpen((prev) => ({
                                                                    ...prev,
                                                                    startDate: false
                                                                }))
                                                            }}
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                                {fieldState.error && (<FieldError> {fieldState.error.message}</FieldError>)}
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
                                                <Popover open={open.endDate} onOpenChange={(open) => setOpen((prev) => ({ ...prev, endDate: open }))}>
                                                    <PopoverTrigger render={<Button variant="outline" id="date" className="justify-start font-normal bg-slate-50">{field.value ? moment(field.value).format("DD/MM/YYYY") : "Select date"}</Button>} />
                                                    <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                                                        <Calendar
                                                            {...field}
                                                            mode="single"
                                                            selected={field.value ? new Date(field.value) : undefined}
                                                            captionLayout="dropdown"
                                                            startMonth={new Date(new Date().getFullYear(), new Date().getMonth())}
                                                            endMonth={new Date(new Date().getFullYear() + 10, 11)}
                                                            disabled={today ? { before: startDate ? moment(startDate).startOf("day").toDate() : today } : undefined}
                                                            onSelect={(date) => {
                                                                field.onChange(date ? moment(date).format("YYYY-MM-DD") : null)
                                                                setOpen((prev) => ({
                                                                    ...prev,
                                                                    endDate: false
                                                                }))
                                                            }}
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                                {fieldState.error && (<FieldError> {fieldState.error.message}</FieldError>)}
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
                                                <Input
                                                    id={field.name}
                                                    name={field.name}
                                                    type="file"
                                                    ref={field.ref}
                                                    onBlur={field.onBlur}
                                                    aria-invalid={fieldState.invalid}
                                                    accept={ACCEPTED_FILE_TYPES}
                                                    onChange={(e) =>
                                                        field.onChange(e.target.files?.[0] ?? null)
                                                    }
                                                />
                                                <p className="text-xs text-muted-foreground">
                                                    PDF, JPG, PNG or DOCX. Maximum size 5 MB.
                                                </p>

                                                {fieldState.invalid && (
                                                    <FieldError errors={[fieldState.error]} />
                                                )}
                                            </Field>
                                        )}
                                    />

                                </div>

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