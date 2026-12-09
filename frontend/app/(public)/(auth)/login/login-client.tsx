"use client"
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import { Spinner } from '@/components/ui/spinner';
import { loginSchema, LoginValues } from '@/lib/validation/login.schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeClosed, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation'
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

const LoginClient = () => {
    const searchParams = useSearchParams();
    const [showPass, setShowPass] = useState(false);

    const email = searchParams.get("email");

    const { handleSubmit, control, formState, setError } = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: email ? email : "",
            password: ""
        }

    });
    const loginSubmit = () => { }


    return (

        <form noValidate className="space-y-5" onSubmit={handleSubmit(loginSubmit)}>
            <FieldSet>
                <FieldGroup>
                    <Controller
                        name="email"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field>

                                <FieldLabel htmlFor="email">Email address</FieldLabel>
                                <Input
                                    {...field}
                                    id="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                />
                                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                            </Field>
                        )}
                    />
                    <Controller
                        name="password"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field>

                                <FieldLabel htmlFor="password">Password</FieldLabel>
                                <div className="relative">
                                    <Input
                                        {...field}
                                        id="password"
                                        type={showPass ? "text" : "password"}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        className="pr-11"
                                    />

                                    <button onClick={() => setShowPass(!showPass)} type="button" className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                        {showPass ? <EyeOff /> : <Eye />}
                                    </button>
                                    <Link href="/forgot-password"
                                        className="text-xs font-medium text-violet-600 hover:underline">
                                        Forgot password?
                                    </Link>
                                </div>
                                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                            </Field>
                        )}
                    />
                    <Button
                        type="submit"
                        disabled={formState.isSubmitting}
                        className={` w-full bg-violet-600 font-semibold text-white hover:bg-violet-700 ${formState.isSubmitting ? "bg-violet-500" : ""}`}>
                        {
                            formState.isSubmitting && <Spinner />
                        }  Login
                    </Button>
                </FieldGroup>
            </FieldSet>

        </form >

    )
}

export default LoginClient