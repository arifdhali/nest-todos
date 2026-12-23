"use client";

import { useParams, useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Field, FieldError, FieldGroup, FieldLabel, FieldSet, FieldDescription } from "@/components/ui/field";
import { AddProjectValues } from "@/lib/validation/project.schema";

import API from "@/lib/api/API";

import { addMemberSchema, addMembersValues } from "@/lib/validation/member.schema";
import { useEffect, useState } from "react";

export default function AddProjectPage() {
    const [member, setMember] = useState();
    const router = useRouter();
    const { id } = useParams();



    const { control, handleSubmit, formState, setError, reset } = useForm<addMembersValues>({
        resolver: zodResolver(addMemberSchema),
        defaultValues: {
            first_name: "",
            last_name: "",
            email: ""
        }
    });

    const editMembersSubmitForm = async (data: addMembersValues) => {
        const payload = Object.fromEntries(
            Object.entries(data).filter(([key]) => formState.dirtyFields[key as keyof addMembersValues])
        );

        if (!Object.keys(payload).length) return;

        try {
            const response = await API.patch(`/members/${id}/update`, payload);
            if (response.data?.success) {
                toast.success(response.data?.message || "Member updated successfully");
                reset();
                router.push("/members");
            }

        } catch (err: unknown) {

            if (isAxiosError(err)) {
                const errors = err.response?.data?.errors;
                if (errors && typeof errors === "object") {
                    Object.entries(errors).forEach(([key, message]) => {
                        setError(key as keyof addMembersValues, {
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

    useEffect(() => {

        async function fetchMember() {
            const response = await API.get(`/members/${id}`);
            if (response.data.success) {
                const member = response.data.data;
                reset({
                    first_name: member.first_name,
                    last_name: member.last_name,
                    email: member.email
                })
            }
        }
        fetchMember();
    }, [id])
    return (
        <div className="p-4 md:p-8">
            <div className="mb-8">

                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-violet-500/10 p-3">
                        <FolderPlus size={24} className="text-violet-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Update Members</h1>
                        <p className="mt-1 text-sm text-muted-foreground"> Create a project, define its budget and manage its timeline.</p>
                    </div>
                </div>
            </div>

            <Card className="max-w-200">
                <CardContent className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit(editMembersSubmitForm)} className="space-y-6">
                        <FieldSet>
                            <FieldGroup>
                                <Controller
                                    name="first_name"
                                    control={control}
                                    render={({ field, fieldState }) => (

                                        <Field >

                                            <FieldLabel htmlFor="first_name">
                                                First Name
                                                <span className="text-red-600">
                                                    *
                                                </span>
                                            </FieldLabel>

                                            <Input
                                                {...field}
                                                id="first_name"
                                                placeholder="e.g. John"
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
                                    name="last_name"
                                    control={control}
                                    render={({ field, fieldState }) => (

                                        <Field >
                                            <FieldLabel htmlFor="last_name">
                                                Last Name
                                                <span className="text-red-600">
                                                    *
                                                </span>
                                            </FieldLabel>

                                            <Input
                                                {...field}
                                                id="last_name"
                                                placeholder="e.g. Doe"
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
                                    name="email"
                                    control={control}
                                    render={({ field, fieldState }) => (
                                        <Field >

                                            <FieldLabel htmlFor="email">Email</FieldLabel>
                                            <Input
                                                {...field}
                                                id="email"
                                                type="email"
                                                placeholder="you@example.com"
                                                autoComplete="email"
                                                aria-invalid={fieldState.invalid}
                                            />
                                            <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                                        </Field>
                                    )}
                                />

                                <div className="  pt-6">

                                    <Button type="submit" disabled={formState.isSubmitting || !formState.isDirty} className="bg-violet-600 font-semibold text-white hover:bg-violet-700 disabled:bg-gray-700">
                                        {formState.isSubmitting && (<Spinner />)}
                                        {formState.isSubmitting ? "Updating Member..." : "Update Member"}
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