"use client";
import { useForm, Controller, FieldErrors, FieldValues } from "react-hook-form"
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { getCountryCallingCode } from "libphonenumber-js";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { registerSchema, RegisterValues } from "@/lib/validation/register.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import PhoneInput from 'react-phone-number-input'
import "react-phone-number-input/style.css";
import moment from "moment"
import { RegisterApi } from "@/lib/api/Auth";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner"
import { useRouter } from "next/navigation";
export default function RegisterClient() {

    return (
        <div className="grid min-h-[650px]   gap-12 lg:grid-cols-2 lg:gap-20">
            <div className="relative hidden h-[620px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-100 via-indigo-200 to-violet-300 lg:block">

                <div className="absolute -left-24 top-20 h-96 w-96 rounded-full bg-blue-400/50 blur-3xl" />

                <div className="absolute -right-20 top-32 h-96 w-96 rounded-full bg-violet-500/40 blur-3xl" />

                <div className="absolute -bottom-32 left-20 h-96 w-96 rounded-full bg-white/70 blur-3xl" />

                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative h-[440px] w-[340px] rotate-[-25deg] rounded-[100px] border border-white/70 bg-gradient-to-br from-white/80 via-blue-300/40 to-indigo-500/60 shadow-2xl backdrop-blur-sm">

                        <div className="absolute inset-8 rounded-[80px] border border-white/70 bg-gradient-to-tr from-indigo-500/50 via-blue-300/30 to-white/80 shadow-xl" />

                        <div className="absolute inset-16 rounded-[60px] bg-gradient-to-br from-white/70 via-violet-300/40 to-blue-500/50 shadow-inner" />

                        <div className="absolute -right-12 top-20 h-40 w-40 rounded-full bg-blue-400/50 blur-3xl" />

                    </div>
                </div>


                <div className="absolute bottom-10 left-10 z-10 max-w-sm">
                    <h2 className="text-3xl font-bold text-slate-900">
                        Organize your work.
                        <br />
                        Achieve more.
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-slate-700">
                        Bring your tasks, projects and team together.
                        Stay focused and get things done with TaskFlow.
                    </p>
                </div>
            </div>
            <FormPanel />
        </div>
    );
}


function FormPanel() {
    const router = useRouter();
    const themeItems = [
        { label: "Light", value: "light" },
        { label: "Dark", value: "dark" },
        { label: "System", value: "system" },
    ];
    const [open, setOpen] = useState(false)
    const [today, setToday] = useState<Date>();

    useEffect(() => {
        setToday(new Date());
    }, []);
    const { handleSubmit, control, setValue, setError, formState, reset } = useForm<RegisterValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            first_name: "",
            last_name: "",
            email: "",
            dob: null,
            country_code: "",
            phone: "",
            address: "",
            preferences: {
                theme: "light",
            },
        }
    });


    const registerSubmit = async (data: RegisterValues) => {

        try {

            const registered = await RegisterApi(data);
            if (registered.success) {
                toast.success(registered.message);
                reset()
                router.push("/login")
            }
        } catch (err: unknown) {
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
    const onInvalid = (errors: FieldErrors<RegisterValues>) => {
        console.log("ERRORS:", errors);
    };

    return (
        <div className="">

            {/* Heading */}
            <div className="mb-8">


                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                    Create an account
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Join TaskFlow and start managing your tasks.
                </p>
            </div>

            {/* Registration Form */}
            <form noValidate onSubmit={handleSubmit(registerSubmit, onInvalid)}>
                <FieldSet className="space-y-5">
                    <FieldGroup>

                        <Controller
                            name="first_name"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field >
                                    <FieldLabel htmlFor="firstName">First Name <span className="text-red-500">*</span></FieldLabel>
                                    <Input
                                        {...field}
                                        aria-invalid={fieldState.invalid}
                                        id="firstName" placeholder="First name" autoComplete="given-name" required className=" bg-slate-50" />
                                    <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                                </Field>
                            )} />
                        <Controller
                            name="last_name"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field >
                                    <FieldLabel htmlFor="lastName">Last Name <span className="text-red-500">*</span></FieldLabel>
                                    <Input {...field} id="lastName" placeholder="Last name" autoComplete="family-name" required className=" bg-slate-50"
                                        aria-invalid={fieldState.invalid}
                                    />
                                    <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                                </Field>
                            )}
                        />

                        <Controller
                            name="email"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field>
                                    <FieldLabel htmlFor="email">
                                        Email Address <span className="text-red-500">*</span>
                                    </FieldLabel>
                                    <div>
                                        <Input
                                            {...field}
                                            id="email"
                                            type="email"
                                            placeholder="you@example.com"
                                            autoComplete="email"
                                            required
                                            className=" bg-slate-50"
                                            aria-invalid={fieldState.invalid}
                                        />
                                        <FieldDescription className="text-xs ">This email will use to send essential informations.</FieldDescription>
                                    </div>
                                    <FieldError errors={fieldState.error ? [fieldState.error] : []} />
                                </Field>
                            )}
                        />
                        <Controller
                            name="dob"
                            control={control}
                            render={({ field }) => (

                                <Field>
                                    <FieldLabel htmlFor="email">
                                        Date Of Birth
                                    </FieldLabel>
                                    <Popover open={open} onOpenChange={setOpen}>
                                        <PopoverTrigger render={<Button variant="outline" id="date" className="justify-start font-normal bg-slate-50">{field.value ? new Date(field.value).toLocaleDateString() : "Select date"}</Button>} />
                                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                                            <Calendar
                                                {...field}
                                                mode="single"
                                                selected={field.value ? new Date(field.value) : undefined}
                                                defaultMonth={field.value ? new Date(field.value) : undefined}
                                                captionLayout="dropdown"
                                                disabled={today ? { after: today } : undefined}
                                                onSelect={(date) => {
                                                    field.onChange(
                                                        date ? moment(date).format("YYYY-MM-DD") : null
                                                    )
                                                    setOpen(false)
                                                }}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </Field>
                            )}
                        />
                        <Controller
                            name="phone"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field>
                                    <FieldLabel htmlFor="email">Phone</FieldLabel>
                                    <PhoneInput
                                        id="phone"
                                        international
                                        defaultCountry="IN"
                                        countryCallingCodeEditable={false}
                                        value={field.value || ""}
                                        onChange={(value) => {
                                            const digits = value?.replace(/\D/g, "") ?? "";

                                            if (digits.length <= 10) {
                                                field.onChange(value);
                                            }
                                        }} className="custom-phone bg-slate-50 border p-2 h-12 rounded-md"
                                        onCountryChange={(country) => {
                                            setValue("country_code", getCountryCallingCode(country))
                                        }}
                                        limitMaxLength={true}
                                    />
                                    {fieldState.error && (
                                        <FieldError>{fieldState.error.message}</FieldError>
                                    )}
                                </Field>
                            )}
                        />
                        <Controller
                            name="address"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field >
                                    <FieldLabel htmlFor="email">Address</FieldLabel>
                                    <Textarea {...field}
                                        className="bg-slate-50" />

                                    {fieldState.error && (
                                        <FieldError>{fieldState.error.message}</FieldError>
                                    )}
                                </Field>
                            )} />
                        <Controller
                            name="preferences.theme"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field>
                                    <FieldLabel>Theme</FieldLabel>

                                    <Select
                                        items={themeItems}
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger className="w-full bg-slate-50">
                                            <SelectValue placeholder="Select theme" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            <SelectGroup>
                                                {themeItems.map((item) => (
                                                    <SelectItem
                                                        key={item.value}
                                                        value={item.value}
                                                    >
                                                        {item.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>

                                    {fieldState.error && (
                                        <FieldError>
                                            {fieldState.error.message}
                                        </FieldError>
                                    )}
                                </Field>
                            )} />
                        <Button
                            type="submit"
                            disabled={formState.isSubmitting}
                            className={` w-full bg-violet-600 font-semibold text-white hover:bg-violet-700 ${formState.isSubmitting ? "bg-violet-500" : ""}`}
                        >
                            {
                                formState.isSubmitting && <Spinner />
                            }
                            Create Account
                        </Button>
                    </FieldGroup>
                </FieldSet>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-400">OR</span>
                <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Social Signup */}
            <div className="space-y-3">

                <Button
                    type="button"
                    variant="outline"
                    className=" w-full gap-3 font-normal"
                >
                    <span className="text-lg font-bold text-blue-600">G</span>
                    Sign up with Google
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    className=" w-full gap-3 font-normal"
                >
                    <span className="text-lg font-bold text-blue-700">f</span>
                    Sign up with Facebook
                </Button>

            </div>

            {/* Login Link */}
            <p className="mt-7 text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                    href="/login"
                    className="font-semibold text-violet-600 hover:underline"
                >
                    Sign in
                </Link>
            </p>

            {/* Terms */}
            <p className="mt-8 text-center text-xs leading-5 text-slate-400">
                By signing up, you agree to our{" "}
                <Link href="/terms" className="font-medium underline">
                    Terms and Conditions
                </Link>
                .
            </p>

        </div>
    )
}