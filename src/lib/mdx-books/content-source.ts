import { createClient } from "@supabase/supabase-js";
import fs from "node:fs/promises";
import path from "node:path";
import {
  type BookContentSource,
  type BookManifest,
  type LessonDocument,
  type SearchIndexEntry,
  validateBookManifest,
} from "./contracts";

/**
 * Resolve safe path inside rootDir to prevent path traversal attacks
 * Chuẩn hóa đường dẫn an toàn bên trong thư mục gốc, chặn path traversal
 */
function resolveSafePath(baseDir: string, ...segments: string[]): string {
  const resolvedBase = path.resolve(baseDir);
  const target = path.resolve(resolvedBase, ...segments);
  if (!target.startsWith(resolvedBase + path.sep) && target !== resolvedBase) {
    throw new Error("Đường dẫn truy cập nội dung không hợp lệ");
  }
  return target;
}

function getStorageClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Thiếu biến môi trường NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Local JSON/HTML implementation of BookContentSource (reads from mock-books/)
 * Bộ đọc nội dung sách mẫu trên máy từ thư mục mock-books/ (CONTENT_SOURCE=local)
 */
export class LocalBookContentSource implements BookContentSource {
  private readonly mockBooksDir: string;

  constructor(mockBooksDir = path.join(process.cwd(), "mock-books")) {
    this.mockBooksDir = mockBooksDir;
  }

  async getManifest(bookSlug: string): Promise<BookManifest> {
    const filePath = resolveSafePath(this.mockBooksDir, bookSlug, "manifest.json");
    const raw = JSON.parse(await fs.readFile(filePath, "utf8")) as unknown;
    return validateBookManifest(raw);
  }

  async getLesson(bookSlug: string, lessonSlug: string): Promise<LessonDocument> {
    const filePath = resolveSafePath(
      this.mockBooksDir,
      bookSlug,
      "lessons",
      `${lessonSlug}.json`
    );
    return JSON.parse(await fs.readFile(filePath, "utf8")) as LessonDocument;
  }

  async getSearchIndex(bookSlug: string): Promise<SearchIndexEntry[]> {
    const filePath = resolveSafePath(this.mockBooksDir, bookSlug, "search-index.json");
    return JSON.parse(await fs.readFile(filePath, "utf8")) as SearchIndexEntry[];
  }

  async getInteractiveHtml(bookSlug: string, interactiveFile: string): Promise<string> {
    const cleanName = path.basename(interactiveFile);
    const filePath = resolveSafePath(
      this.mockBooksDir,
      bookSlug,
      "interactives",
      cleanName
    );
    return fs.readFile(filePath, "utf8");
  }
}

/**
 * Supabase Private Storage Bucket ('books') implementation of BookContentSource
 * Bộ đọc nội dung sách từ Private Bucket 'books' trên Supabase (CONTENT_SOURCE=supabase)
 */
export class SupabaseBookContentSource implements BookContentSource {
  private readonly bucket = "books";

  private async downloadText(objectPath: string): Promise<string> {
    const supabase = getStorageClient();
    const { data, error } = await supabase.storage
      .from(this.bucket)
      .download(objectPath);
    if (error || !data) {
      throw new Error(`Không thể tải nội dung ${objectPath}: ${error?.message ?? "not found"}`);
    }
    return data.text();
  }

  async getManifest(bookSlug: string): Promise<BookManifest> {
    const raw = JSON.parse(await this.downloadText(`${bookSlug}/manifest.json`)) as unknown;
    return validateBookManifest(raw);
  }

  async getLesson(bookSlug: string, lessonSlug: string): Promise<LessonDocument> {
    const text = await this.downloadText(`${bookSlug}/lessons/${lessonSlug}.json`);
    return JSON.parse(text) as LessonDocument;
  }

  async getSearchIndex(bookSlug: string): Promise<SearchIndexEntry[]> {
    const text = await this.downloadText(`${bookSlug}/search-index.json`);
    return JSON.parse(text) as SearchIndexEntry[];
  }

  async getInteractiveHtml(bookSlug: string, interactiveFile: string): Promise<string> {
    const cleanName = path.basename(interactiveFile);
    return this.downloadText(`${bookSlug}/interactives/${cleanName}`);
  }
}

/**
 * Create a short-lived (default 15 minutes) Signed URL for private book media assets
 * Tạo Signed URL thời hạn tối đa 15 phút (900 giây) cho tài nguyên media bài học
 */
export async function createSignedBookMediaUrl(
  bookSlug: string,
  relPath: string,
  expiresInSeconds = 900
): Promise<string> {
  const supabase = getStorageClient();
  const objectPath = `${bookSlug}/media/${relPath}`;
  const { data, error } = await supabase.storage
    .from("books")
    .createSignedUrl(objectPath, expiresInSeconds);
  if (error || !data?.signedUrl) {
    throw new Error(`Không thể tạo Signed URL cho ${objectPath}`);
  }
  return data.signedUrl;
}

/**
 * Sách đã đăng bằng mdx-books (thư mục `.published`) được ưu tiên: mục lục lấy từ cổng đọc (M6.1);
 * sách chưa đăng thì dùng bộ đọc cũ. Chỉ mục lục đổi; bài, ảnh, mô phỏng của sách đã đăng đi qua `published.ts`.
 */
class PublishedFirstContentSource implements BookContentSource {
  constructor(private readonly legacy: BookContentSource) {}

  async getManifest(bookSlug: string): Promise<BookManifest> {
    const { getPublishedManifest } = await import("./published");
    return (await getPublishedManifest(bookSlug)) ?? this.legacy.getManifest(bookSlug);
  }
  getLesson(bookSlug: string, lessonSlug: string): Promise<LessonDocument> {
    return this.legacy.getLesson(bookSlug, lessonSlug);
  }
  getSearchIndex(bookSlug: string): Promise<SearchIndexEntry[]> {
    return this.legacy.getSearchIndex(bookSlug);
  }
  getInteractiveHtml(bookSlug: string, interactiveFile: string): Promise<string> {
    return this.legacy.getInteractiveHtml(bookSlug, interactiveFile);
  }
}

export function createBookContentSource(): BookContentSource {
  const legacy =
    (process.env.CONTENT_SOURCE ?? "local") === "supabase"
      ? new SupabaseBookContentSource()
      : new LocalBookContentSource();
  return new PublishedFirstContentSource(legacy);
}
