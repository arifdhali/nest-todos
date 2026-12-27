import { z } from "zod";
import { passwordMinLength } from "./login.schema";

export const settingsSchema = z
    .object({
        first_name: z.string().trim().min(1, "First name is required"),
        last_name: z.string().trim().min(1, "Last name is required"),
        email: z.string().trim().toLowerCase().email("Enter a valid email"),
        password: z.string(),
        confirm_password: z.string(),
    })
    .superRefine(({ password, confirm_password }, ctx) => {
        if (!password && !confirm_password) return;

        if (password.length < 12) {
            ctx.addIssue({
                code: "custom",
                path: ["password"],
                message: `Password must be at least ${passwordMinLength} characters long.`,
            });
        }

        if (!confirm_password || password !== confirm_password) {
            ctx.addIssue({
                code: "custom",
                path: ["confirm_password"],
                message: confirm_password
                    ? "Passwords do not match"
                    : "Confirm your new password",
            });
        }
    });

export type SettingsValues = z.infer<typeof settingsSchema>;