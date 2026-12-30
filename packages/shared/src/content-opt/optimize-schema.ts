import { z } from "zod";

export const optimizeV1RequestSchema = z
  .object({
    webpage_content: z.string().min(1).optional(),
    url: z.string().url().optional(),
    score_threshold: z.number().min(0).max(100).default(88),
    max_attempts: z.number().int().min(1).max(5).default(3),
    num_queries: z.number().int().min(1).max(10).optional(),
    model: z.string().optional(),
    force_render: z.boolean().optional(),
  })
  .refine((d) => Boolean(d.webpage_content?.trim() || d.url), {
    message: "Provide webpage_content or url",
  });

export type OptimizeV1Request = z.infer<typeof optimizeV1RequestSchema>;
