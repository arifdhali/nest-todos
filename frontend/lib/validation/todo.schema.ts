import z from "zod";
import { MAX_FILE_SIZE } from "../tiptap-utils";
import { ACCEPTED_FILE_MIME_TYPES } from "@/types/global";


export const MAX_FILES = 5;

export const attachmentSchema = z
    .array(
        z.file()
            .max(MAX_FILE_SIZE, "Each file must not exceed 5 MB")
            .mime(ACCEPTED_FILE_MIME_TYPES, "Unsupported file type")
    )
    .max(MAX_FILES, `You can upload a maximum of ${MAX_FILES} files`);

const descriptionSchema = z.object({
    type: z.literal("doc"),
    content: z.array(z.record(z.string(), z.unknown())).optional(),
})
export const addTodoSchema = z.object({
    subject: z.string().trim().min(1, "Subject is required"),
    project_id: z.string().nonempty("Select a project name"),
    description: descriptionSchema,
    shared_with: z.array(
        z.object({ id: z.number().int().positive() })).nonempty("Share the user"),
    priority: z
        .number()
        .int()
        .min(1, "Priority is required")
        .max(999, "Priority can be Maxium 999 "),
    attachment: attachmentSchema.optional()


})

export type AddTodoValues = z.infer<typeof addTodoSchema>;
export type AddTodoInput = z.input<typeof addTodoSchema>;


export const editTaskSchema = addTodoSchema.omit({
    project_id: true,
});

export type EditTaskValues = z.infer<typeof editTaskSchema>;
export type EditTaskInput = z.input<typeof editTaskSchema>;