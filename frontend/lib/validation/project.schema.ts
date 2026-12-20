import { z } from "zod";

export const addProjectSchema = z.object({
    title: z.string()
        .trim()
        .nonempty("Title is required")
    ,
    description: z.string()
        .trim()
        .optional(),

    budget: z.string()
        .nonempty("Budge is required")
        .regex(
            /^\d{1,10}(\.\d{1,2})?$/,
            "Enter a valid budget"
        ),

    startDate: z.iso.date().nonempty("Start Date is required"),

    endDate: z.iso.date().nonempty("End Date is required"),

    status: z.boolean().default(false)

}).refine(
    (data) => data.endDate >= data.startDate,
    {
        message: "End date cannot be before start date",
        path: ["endDate"]
    }
);

export type AddProjectValues = z.infer<typeof addProjectSchema>;