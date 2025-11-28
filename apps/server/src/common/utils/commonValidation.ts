import { z } from "zod";

export const commonValidations = {
	id: z.preprocess(
		(val) => {
			if (typeof val === "string") {
				const num = Number(val);
				return Number.isNaN(num) ? val : num;
			}
			return val;
		},
		z.number().positive("ID must be a positive number")
	),
	pagination: z.object({
		page: z.number().min(1).default(1),
		limit: z.number().min(1).max(100).default(20),
	}),
	timeRanges: z.array(
		z.union([z.number(), z.string(), z.null()])
	).max(2).optional(),
};

export type PaginationSchema = z.infer<typeof commonValidations.pagination>;
