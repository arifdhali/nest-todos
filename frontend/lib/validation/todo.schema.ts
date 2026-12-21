import z from "zod";

const sharedPermissionSchema = z.object({
    id: z.number().int().positive(),
    read: z.boolean().default(true),
    write: z.boolean().default(false),
});


const descriptionSchema = z.object({
    type: z.literal("doc"),
    content: z.array(z.record(z.string(), z.unknown())).optional(),
})
export const addTodoSchema = z.object({
    subject: z.string().trim().min(1, "Subject is required"),
    project_id: z.string().nonempty("Select a project name"),
    description: descriptionSchema,
    shared_with: z.array(sharedPermissionSchema).optional(),
    priority: z
        .number()
        .int()
        .min(1, "Priority is required")
        .max(999, "Priority can be Maxium 999 ")

})

export type AddTodoValues = z.infer<typeof addTodoSchema>;
export type AddTodoInput = z.input<typeof addTodoSchema>;