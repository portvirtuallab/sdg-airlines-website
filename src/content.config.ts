import { defineCollection, reference, z } from "astro:content";
import { glob } from "astro/loaders";

/**
 * Every editorial entry carries its provenance and a review date, so a
 * maintainer can tell at a glance what has been checked and what has not.
 * `source` is the legacy URL the content came from, or "original" when this
 * repository wrote it.
 */
const provenance = {
  /** Stable id. Changing it changes the URL, so treat it as permanent. */
  title: z.string(),
  /** Unique per page — this becomes the meta description. */
  description: z.string(),
  /** Order within its directory listing. */
  order: z.number().default(50),
  /** Legacy source URL, or "original". */
  source: z.string(),
  /** verified: checked against the source. rewritten: claim corrected. original: new. */
  status: z.enum(["verified", "rewritten", "original", "unverified"]),
  reviewed: z.coerce.date(),
  /** Short note shown to maintainers in docs, not rendered on the page. */
  note: z.string().optional(),
};

const cargoServices = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/cargo-services" }),
  schema: z.object({
    ...provenance,
    /** Cargo type id in the quoter, when one matches. */
    quoterType: z.enum(["GEN", "DGR", "PHA", "PER", "VAL"]).optional(),
    /** Headline acceptance facts, rendered as a spec list. */
    specs: z
      .array(z.object({ label: z.string(), value: z.string() }))
      .default([]),
    /** Outbound reference, e.g. the IATA manual this is based on. */
    reference: z.object({ label: z.string(), url: z.string().url() }).optional(),
  }),
});

const resources = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/resources" }),
  // image() resolves paths relative to the entry file and hands the page an
  // ImageMetadata, so Astro can emit responsive WebP with real dimensions.
  schema: ({ image }) => z.object({
    ...provenance,
    /** Photographs shown above the body copy. */
    gallery: z
      .array(
        z.object({
          src: image(),
          alt: z.string(),
          caption: z.string().optional(),
        })
      )
      .default([]),
    /** Groups the resource index. */
    kind: z.enum(["reference", "download", "specification", "tool"]),
    /** Download descriptors, with format stated as the brief requires. */
    downloads: z
      .array(
        z.object({
          label: z.string(),
          url: z.string().url(),
          format: z.string(),
          /** Size or revision date when the source states one. */
          detail: z.string().optional(),
          /** Access level we could not verify without a student account. */
          accessUnverified: z.boolean().default(false),
        })
      )
      .default([]),
  }),
});

const about = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/about" }),
  schema: z.object({
    ...provenance,
    related: z.array(reference("about")).default([]),
  }),
});

export const collections = { cargoServices, resources, about };
