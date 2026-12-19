"use client";
import { useForm, Controller, FieldErrors } from "react-hook-form"
import { useEffect, useState } from "react";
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
import { executeRecaptcha } from "@/lib/recaptch";
export default function RegisterClient() {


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
            recaptcha_token: ""
        }
    });


    const registerSubmit = async (data: RegisterValues) => {

        try {
            const recaptchaToken = await executeRecaptcha("register");
            const payload = {
                ...data,
                recaptcha_token: recaptchaToken

            }
            const registered = await RegisterApi(payload);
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
                toast.error(err?.response?.data.message || "Something went wrong!");

            }
        }

    }
    const onInvalid = (errors: FieldErrors<RegisterValues>) => {
        console.log("ERRORS:", errors);
    };

    return (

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
                    {/* <Controller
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
                        )} /> */}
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

    )

}


