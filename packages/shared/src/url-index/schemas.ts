import { z } from "zod";

export const indexV1RequestSchema = z
  .object({
    url: z.string().url().optional(),
    urls: z.array(z.string().url()).optional(),
    force_render: z.boolean().optional(),
    html_fallback: z.string().min(50).optional(),
    target_tokens: z.number().int().min(40).max(256).optional(),
    overlap_ratio: z.number().min(0).max(0.5).optional(),
  })
  .refine((d) => Boolean(d.url || (d.urls && d.urls.length)), {
    message: "Provide url or urls[]",
  });

export const scoreUrlsRequestSchema = z.object({
  query: z.string().min(1),
  anchors: z.array(z.string().min(1)).optional(),
  topK: z.number().int().min(1).max(50).optional(),
  driftWindow: z.number().int().min(1).max(64).optional(),
  penalty: z.number().min(0).max(1).optional(),
  blendMaxSim: z.boolean().optional(),
});
