"use client"
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import { Spinner } from '@/components/ui/spinner';
import { LoginApi } from '@/lib/api/Auth';
import { executeRecaptcha } from '@/lib/recaptch';
import { loginSchema, LoginValues } from '@/lib/validation/login.schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

const LoginClient = () => {

    const router = useRouter();
    const searchParams = useSearchParams();
    const [showPass, setShowPass] = useState(true);

    const email = searchParams.get("email");

    const { handleSubmit, control, formState, setError, reset } = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: email ? email : "",
            password: ""
        }

    });
    const loginSubmit = async (data: LoginValues) => {

        try {


            const recaptchaToken = await executeRecaptcha("login");
            const payload = {
                ...data,
                recaptcha_token: recaptchaToken

            }
            const loginResponse = await LoginApi(payload);

            if (loginResponse.success) {
                toast.success(loginResponse.message);
                reset();
                router.replace("/dashboard")
            }
        } catch (err) {
            console.log(err)

            const message: string = err && err.response?.data.message;
            if (err.response?.data.errors) {
                Object.entries(err.response?.data.errors).forEach(([key, msg]) => {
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


    return (

        <form className="space-y-5" onSubmit={handleSubmit(loginSubmit)}>
            <FieldSet>
                <FieldGroup>
                    <Controller
                        name="email"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field >

                                <FieldLabel htmlFor="email">Email address</FieldLabel>
                                <Input
                                    {...field}
                                    id="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                    className=" bg-slate-50"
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
                                        aria-invalid={fieldState.invalid}
                                        type={showPass ? "text" : "password"}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        className="  pr-11"
                                    />

                                    <button onClick={() => setShowPass(!showPass)} type="button" className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                        {showPass ? <EyeOff /> : <Eye />}
                                    </button>
                                </div>
                                <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                                <Link href="/forgot-password"
                                    className="text-xs font-medium text-violet-600 hover:underline">
                                    Forgot password?
                                </Link>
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