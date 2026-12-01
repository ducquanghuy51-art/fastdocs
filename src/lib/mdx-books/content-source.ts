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

export function createBookContentSource(): BookContentSource {
  return new LocalBookContentSource();
}
