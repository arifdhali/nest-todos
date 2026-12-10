import { z } from "zod";

export const registerSchema = z.object({
    first_name: z
        .string()
        .trim()
        .min(2, "First name must contain at least 2 characters")
        .max(50, "First name is too long"),

    last_name: z
        .string()
        .trim()
        .min(2, "Last name must contain at least 2 characters")
        .max(50, "Last name is too long"),

    email: z
        .string()
        .trim()
        .email("Please enter a valid email address"),

    dob: z.string().nullable().optional(),

    country_code: z
        .string()
        .trim()
        .optional()
        .default(""),
    phone: z
        .string()
        .trim()
        .optional()
        .default(""),

    address: z
        .string()
        .trim()
        .max(500, "Address is too long"),

    preferences: z.object({
        theme: z.enum(["light", "dark", "system"]),
    }).optional(),
    recaptcha_token: z
        .string()
        .trim()
}).superRefine((data, ctx) => {
    if (data.phone !== "") {
        if (data.phone.length < 10) {
            ctx.addIssue({
                code: "custom",
                path: ["phone"],
                message: "Phone number must be between 10 and 15 characters",
            });
        }

        if (!data.country_code) {
            ctx.addIssue({
                code: "custom",
                path: ["country_code"],
                message: "Country code is required when phone is provided",
            });
        }
    }
});

export type RegisterValues = z.infer<typeof registerSchema>;
