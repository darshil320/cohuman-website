import { z } from "zod";
import { PIECE_GROUPS } from "./piece-schema";

/**
 * The shape of `src/data/designers.json`, validated when the local repository loads it.
 *
 * A designer is credited on the pieces they designed (`Piece.designer` carries the name)
 * and has a card on /collections under their collection and an entry on /designers. More
 * designers join as collections are added: one entry each, and the /designers page links
 * to the group their collection sits in.
 *
 * Content is checked rather than trusted. The bio states only what the catalogue states —
 * no counted claims, no history Cohuman has not confirmed.
 */
export const designerSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "slug must be kebab-case"),
  name: z.string().trim().min(1),
  /** "Strategic design partner" (meeting of 27 Nov 2026). */
  title: z.string().trim().min(1),
  /** The designer's studio, as the catalogue prints it. */
  studio: z.string().trim().min(1).optional(),
  /** One short paragraph, as supplied by the client. Omitted until the approved text arrives. */
  bio: z.string().trim().min(1).optional(),
  /** The collection they designed: the menu group it sits in and its label. */
  collection: z.object({
    group: z.enum(PIECE_GROUPS),
    label: z.string().trim().min(1),
  }),
  photo: z
    .object({
      src: z.string().regex(/^\/designers\/[\w.-]+\.(jpe?g|png|webp|avif)$/i, "photo must be in public/designers/"),
      alt: z.string().trim().min(1, "photo needs alt text"),
    })
    .optional(),
  linkedin: z
    .string()
    .url()
    .regex(/^https:\/\/(www\.)?linkedin\.com\//, "LinkedIn link must be an https linkedin.com URL")
    .optional(),
});

export const designersSchema = z
  .array(designerSchema)
  .refine((list) => new Set(list.map((d) => d.slug)).size === list.length, "designer slugs must be unique");

export type Designer = z.infer<typeof designerSchema>;
