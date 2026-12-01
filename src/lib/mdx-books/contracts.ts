import { z } from "zod";

/**
 * 3-tier BookManifest & mdx-book contracts (Option A integration)
 * Hợp đồng chuẩn mdx-book: Manifest 3 tầng, LessonDocument, AccessDecision, CanReadFn
 */

export type AccessTier = "free" | "paid";

export const ManifestLessonSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  access: z.enum(["free", "paid"]),
  durationMinutes: z.number().int().positive().optional(),
  hasInteractive: z.boolean().optional(),
});

export const ManifestChapterSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  order: z.number().int().positive(),
  lessons: z.array(ManifestLessonSchema).min(1),
});

export const InteractiveAssetSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  file: z.string().min(1),
  access: z.enum(["free", "paid"]),
});

export const BookManifestSchema = z.object({
  schemaVersion: z.literal("1.0.0"),
  bookSlug: z.string().min(1),
  version: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  author: z.string().min(1),
  seriesSlug: z.string().min(1),
  frontmatter: z.array(ManifestLessonSchema),
  chapters: z.array(ManifestChapterSchema).min(1),
  backmatter: z.array(ManifestLessonSchema),
  interactives: z.array(InteractiveAssetSchema),
});

export type ManifestLesson = z.infer<typeof ManifestLessonSchema>;
export type ManifestChapter = z.infer<typeof ManifestChapterSchema>;
export type InteractiveAsset = z.infer<typeof InteractiveAssetSchema>;
export type BookManifest = z.infer<typeof BookManifestSchema>;

export interface LessonBlock {
  type: "paragraph" | "theorem" | "example" | "hint" | "interactive";
  title?: string;
  tier?: 1 | 2;
  body?: string;
  latex?: string;
  interactiveId?: string;
}

export interface LessonDocument {
  bookSlug: string;
  lessonSlug: string;
  chapterTitle: string;
  title: string;
  access: AccessTier;
  blocks: LessonBlock[];
}

export interface SearchIndexEntry {
  lessonSlug: string;
  chapterTitle: string;
  title: string;
  access: AccessTier;
  excerpt: string;
  keywords: string[];
}

export interface AccessDecision {
  allowed: boolean;
  reason:
    | "free_preview"
    | "entitled"
    | "unauthenticated"
    | "not_entitled"
    | "expired"
    | "revoked"
    | "device_revoked";
}

export type CanReadFn = (params: {
  userId: string | null;
  bookSlug: string;
  lessonSlug: string;
  manifest: BookManifest;
}) => Promise<AccessDecision>;

export interface ProgressAdapter {
  getProgress(userId: string, bookId: string): Promise<{
    lastLessonSlug: string;
    completedLessons: string[];
    percentComplete: number;
  } | null>;
  saveProgress(params: {
    userId: string;
    bookId: string;
    lastLessonSlug: string;
    completedLessons: string[];
    percentComplete: number;
  }): Promise<void>;
}

export interface BookContentSource {
  getManifest(bookSlug: string): Promise<BookManifest>;
  getLesson(bookSlug: string, lessonSlug: string): Promise<LessonDocument>;
  getSearchIndex(bookSlug: string): Promise<SearchIndexEntry[]>;
  getInteractiveHtml(bookSlug: string, interactiveFile: string): Promise<string>;
}

/**
 * Validate raw JSON against the 3-tier BookManifest schema
 * Kiểm tra tính hợp lệ của BookManifest 3 tầng bằng Zod
 */
export function validateBookManifest(raw: unknown): BookManifest {
  return BookManifestSchema.parse(raw);
}
