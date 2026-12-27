"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError, isAxiosError } from "axios";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import API from "@/lib/api/API";
import { settingsSchema, type SettingsValues, } from "@/lib/validation/setting.schema";

type Profile = Pick<SettingsValues, "first_name" | "last_name" | "email">;

const fieldNames = [
    "first_name",
    "last_name",
    "email",
    "current_password",
    "password",
] as const;

export default function SettingsForm() {
    const [savedProfile, setSavedProfile] = useState<Profile | null>(null);
    const [loadError, setLoadError] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    const { control, handleSubmit, reset, setError, formState: { isDirty, isSubmitting }, } = useForm<SettingsValues>({
        resolver: zodResolver(settingsSchema),
        defaultValues: {
            first_name: "",
            last_name: "",
            email: "",
            confirm_password: "",
            password: "",
        },
    });

    useEffect(() => {
        const controller = new AbortController();

        async function fetchSettings() {
            try {
                const { data } = await API.get<{ success?: boolean; data?: Profile; }>("/users/settings",
                    { signal: controller.signal }
                );

                if (controller.signal.aborted) return;
                if (data?.success === false || !data?.data) {
                    setLoadError(true);
                    return;
                }

                const profile = {
                    first_name: data.data.first_name ?? "",
                    last_name: data.data.last_name ?? "",
                    email: data.data.email ?? "",
                };

                setSavedProfile(profile);
                reset({
                    ...profile,
                    confirm_password: "",
                    password: "",
                });
            } catch {
                if (!controller.signal.aborted) setLoadError(true);
            }
        }

        void fetchSettings();

        return () => controller.abort();
    }, [reset]);

    const submit = async (values: SettingsValues) => {
        if (!savedProfile) return;

        const payload: Partial<Omit<SettingsValues, "confirm_password">> = {};

        if (values.first_name !== savedProfile.first_name.trim()) {
            payload.first_name = values.first_name;
        }

        if (values.last_name !== savedProfile.last_name.trim()) {
            payload.last_name = values.last_name;
        }

        if (values.email !== savedProfile.email.trim().toLowerCase()) {
            payload.email = values.email;
        }

        if (values.password !== "") {
            payload.password = values.password;
        }

        if (Object.keys(payload).length === 0) return;

        try {
            const { data } = await API.patch<{ success?: boolean; message?: string; data?: Partial<Profile>; }>("/users/settings", payload);
            if (data?.success === false) {
                toast.error(data.message || "Failed to save settings");
                return;
            }

            const updatedProfile = {
                first_name: data?.data?.first_name ?? values.first_name,
                last_name: data?.data?.last_name ?? values.last_name,
                email: data?.data?.email ?? values.email,
            };

            setSavedProfile(updatedProfile);
            reset({
                ...updatedProfile,
                confirm_password: "",
                password: "",
            });
            setShowConfirmPassword(false);
            setShowNewPassword(false);

            toast.success(data?.message || "Settings saved");
        } catch (error: unknown) {
            console.log(error)
            if (isAxiosError(error)) {
                const message: string = error && error.response?.data.message;
                if (error.response?.data.errors) {
                    Object.entries(error.response?.data.errors).forEach(([key, msg]) => {
                        setError(key, {
                            type: "server",
                            message: msg
                        })
                    })
                } else {
                    toast.error(message ?? "Something went wrong! Please try again")
                }
            }
        }
    };

    if (loadError) {
        return <p role="alert">Couldn’t load account settings.</p>;
    }

    if (!savedProfile) {
        return <p role="status">Loading account settings…</p>;
    }

    return (
        <Card className="max-w-200">
            <CardContent className="p-6 sm:p-8">
                <form onSubmit={handleSubmit(submit)} noValidate>
                    <FieldGroup>
                        <div className="grid gap-6 sm:grid-cols-2">
                            <Controller
                                name="first_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field>
                                        <FieldLabel htmlFor="first_name">First name</FieldLabel>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            id="first_name"
                                            autoComplete="given-name"
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.error && (
                                            <FieldError>{fieldState.error.message}</FieldError>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="last_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field>
                                        <FieldLabel htmlFor="last_name">Last name</FieldLabel>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            id="last_name"
                                            autoComplete="family-name"
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.error && (
                                            <FieldError>{fieldState.error.message}</FieldError>
                                        )}
                                    </Field>
                                )}
                            />
                        </div>

                        <Controller
                            name="email"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field>
                                    <FieldLabel htmlFor="email">Email address</FieldLabel>
                                    <Input
                                        {...field}
                                        value={field.value ?? ""}
                                        id="email"
                                        type="email"
                                        autoComplete="email"
                                        aria-invalid={fieldState.invalid}
                                    />
                                    {fieldState.error && (
                                        <FieldError>{fieldState.error.message}</FieldError>
                                    )}
                                </Field>
                            )}
                        />

                        <Controller
                            name="confirm_password"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field>
                                    <FieldLabel htmlFor="confirm_password">
                                        Confirm new password
                                    </FieldLabel>

                                    <div className="relative">
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            id="confirm_password"
                                            type={showConfirmPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            placeholder="Re-enter your new password"
                                            aria-invalid={fieldState.invalid}
                                            className="pr-10"
                                        />

                                        <button
                                            type="button"
                                            aria-controls="confirm_password"
                                            aria-label={
                                                showConfirmPassword ? "Hide confirmation" : "Show confirmation"
                                            }
                                            onClick={() => setShowConfirmPassword((visible) => !visible)}
                                            className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-2"
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff size={18} aria-hidden="true" />
                                            ) : (
                                                <Eye size={18} aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>

                                    {fieldState.error && (
                                        <FieldError>{fieldState.error.message}</FieldError>
                                    )}
                                </Field>
                            )}
                        />
                        <Controller
                            name="password"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field>
                                    <FieldLabel htmlFor="password">New password</FieldLabel>

                                    <div className="relative">
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            id="password"
                                            type={showNewPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            placeholder="Enter a new password"
                                            aria-describedby="password-hint"
                                            aria-invalid={fieldState.invalid}
                                            className="pr-10"
                                        />
                                        <button
                                            type="button"
                                            aria-controls="password"
                                            aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                                            onClick={() => setShowNewPassword((visible) => !visible)}
                                            className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-2"
                                        >
                                            {showNewPassword ? (
                                                <EyeOff size={18} aria-hidden="true" />
                                            ) : (
                                                <Eye size={18} aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>

                                    <p id="password-hint" className="text-xs text-muted-foreground">
                                        Leave blank to keep your current password.
                                    </p>

                                    {fieldState.error && (
                                        <FieldError>{fieldState.error.message}</FieldError>
                                    )}
                                </Field>
                            )}
                        />

                        <div className="flex justify-end gap-3 pt-6">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!isDirty || isSubmitting}
                                onClick={() => {
                                    reset();
                                    setShowConfirmPassword(false);
                                    setShowNewPassword(false);
                                }}
                            >
                                Reset
                            </Button>

                            <Button
                                type="submit"
                                disabled={!isDirty || isSubmitting}
                                className="bg-violet-600 font-semibold text-white hover:bg-violet-700"
                            >
                                {isSubmitting ? "Saving..." : "Save changes"}
                            </Button>
                        </div>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}