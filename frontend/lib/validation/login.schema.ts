import { z } from "zod";
export const passwordMinLength = 12;

export const loginSchema = z.object({

    email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Please enter a valid email address"),
    password: z
        .string()
        .min(passwordMinLength)


})

export type LoginValues = z.infer<typeof loginSchema>;
