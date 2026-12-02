/**
 * Thêm 5 sách mẫu của mdx-books vào dữ liệu mock (M6.1): sách, gói giá "Trọn đời" và quyền đọc thử của tài khoản học viên.
 * Chạy lại nhiều lần không sao (cập nhật theo mã). Cần có `.local-data/db.json` (chạy `npm run seed:mock` trước).
 *   npm run seed:mdx-books
 * Sách phải được đăng trước vào thư mục `.published` (`npm run book:publish` ở dự án mdx-book).
 */
import fs from "node:fs";
import path from "node:path";

const DB = path.join(process.cwd(), ".local-data", "db.json");

const SAMPLE_BOOKS = [
  { slug: "calculus-intro", title: "Giải tích nhập môn", subtitle: "Sách mẫu nhỏ: đạo hàm, giới hạn, tích phân", priceVnd: 149000, owned: true },
  { slug: "derivative", title: "Đạo hàm", subtitle: "Sách mẫu về đạo hàm", priceVnd: 99000, owned: true },
  { slug: "derivative-showcase", title: "Đạo hàm (bản trình diễn)", subtitle: "Sách mẫu trình diễn các khối", priceVnd: 99000, owned: false },
  { slug: "block-samples", title: "Sách thử khối", subtitle: "Mỗi loại khối một ví dụ", priceVnd: 99000, owned: false },
  { slug: "calculus-models", title: "Giải tích: mô hình", subtitle: "Sách kiểm thử đầy đủ, 20 bài", priceVnd: 299000, owned: false },
] as const;

const SERIES_ID = "series-04";
const STUDENT_ID = "user-student-001";

interface Db {
  books: Record<string, unknown>[];
  pricingPlans: Record<string, unknown>[];
  entitlements: Record<string, unknown>[];
  [key: string]: unknown;
}

function upsert(list: Record<string, unknown>[], record: Record<string, unknown>): void {
  const at = list.findIndex((item) => item["id"] === record["id"]);
  if (at >= 0) list[at] = record;
  else list.push(record);
}

const db = JSON.parse(fs.readFileSync(DB, "utf8")) as Db;
const now = new Date().toISOString();

SAMPLE_BOOKS.forEach((book, index) => {
  const id = `book-mdx-${book.slug}`;
  upsert(db.books, {
    id,
    seriesId: SERIES_ID,
    slug: book.slug,
    title: book.title,
    subtitle: book.subtitle,
    author: "Sách mẫu mdx-books",
    coverUrl: "/covers/book-04.webp",
    status: "published",
    mdxVersion: "0.29.0",
    summary: "Sách mẫu của thư viện mdx-books, dùng để thử trình đọc.",
    sortOrder: 10 + index,
  });
  upsert(db.pricingPlans, {
    id: `plan-${id}-lifetime`,
    bookId: id,
    comboId: null,
    label: "Trọn đời",
    durationDays: null,
    priceVnd: book.priceVnd,
    isRecommended: true,
    isActive: true,
    sortOrder: 1,
  });
  if (book.owned) {
    upsert(db.entitlements, {
      id: `ent-${id}-student`,
      userId: STUDENT_ID,
      bookId: id,
      expiresAt: null,
      revokedAt: null,
      sourceOrderId: null,
      updatedAt: now,
    });
  }
});

fs.writeFileSync(DB, `${JSON.stringify(db, null, 2)}\n`, "utf8");
console.log(`[PASS] Đã thêm ${SAMPLE_BOOKS.length} sách mẫu vào ${DB}`);
console.log(`       Học viên (${STUDENT_ID}) được đọc cả cuốn: ${SAMPLE_BOOKS.filter((b) => b.owned).map((b) => b.slug).join(", ")}`);
