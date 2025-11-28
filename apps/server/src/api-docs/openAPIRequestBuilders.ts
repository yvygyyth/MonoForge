import { z } from "zod";

export const jsonBody = (schema: z.ZodTypeAny) => {
    return { body: { content: { "application/json": { schema } } } };
}