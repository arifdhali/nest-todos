import { z } from "zod";
export const addMemberSchema = z.object({
    first_name: z.string()
        .trim()
        .nonempty("First name is required"),
    last_name: z.string()
        .trim()
        .nonempty("Last name is required"),
    email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Please enter a valid email address"),




})

export type addMembersValues = z.infer<typeof addMemberSchema>;
