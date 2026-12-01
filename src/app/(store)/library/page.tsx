import { cookies } from "next/headers";
import Link from "next/link";
import { BookCover } from "@/components/store/BookCover";
import {
  DeviceSessionList,
  type SessionViewItem,
} from "@/components/store/DeviceSessionList";
import { DEVICE_COOKIE_NAME, getMaxDevicesForRole } from "@/lib/auth/config";
import { hashDeviceToken } from "@/lib/auth/device";
import { getCurrentUser } from "@/lib/auth/session";
import {
  evaluateEntitlementStatus,
  formatVnd,
  getOrderStatusLabel,
} from "@/lib/catalog/catalog-helpers";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

type LibraryTab = "books" | "orders" | "devices";

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const activeTab: LibraryTab =
    params.tab === "orders" || params.tab === "devices" ? params.tab : "books";

  const repo = createRepository();
  const user = await getCurrentUser(repo);

  if (!user) {
    return (
      <div
        className="mx-auto max-w-lg rounded-md border p-8 text-center"
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
        }}
      >
        <h1 className="font-serif-display text-3xl font-bold">
          Tủ sách của bạn
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
          Đăng nhập để xem danh sách sách đã kích hoạt, lịch sử đơn hàng và quản
          lý thiết bị đang sử dụng.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/login?next=/library"
            className="inline-flex min-h-[44px] items-center rounded-md px-5 text-sm font-semibold"
            style={{
              backgroundColor: "var(--store-accent)",
              color: "var(--store-on-accent)",
            }}
          >
            Đăng nhập vào Tủ sách
          </Link>
          <Link
            href="/books"
            className="inline-flex min-h-[44px] items-center rounded-md border px-5 text-sm font-semibold"
            style={{
              backgroundColor: "var(--store-surface-subtle)",
              borderColor: "var(--store-border)",
              color: "var(--store-text)",
            }}
          >
            Khám phá danh mục
          </Link>
        </div>
      </div>
    );
  }

  const [entitlements, orders, sessions, books, seriesList, cookieStore] =
    await Promise.all([
      repo.listEntitlementsByUser(user.id),
      repo.listOrdersByUser(user.id),
      repo.listActiveSessionsByUser(user.id),
      repo.listBooks({ includeDraft: true }),
      repo.listSeries(),
      cookies(),
    ]);

  const bookMap = new Map(books.map((b) => [b.id, b]));
  const seriesMap = new Map(seriesList.map((s) => [s.id, s]));
  const maxDevices = getMaxDevicesForRole(user.role);

  const rawToken = cookieStore.get(DEVICE_COOKIE_NAME)?.value ?? null;
  const currentHash = rawToken ? hashDeviceToken(rawToken) : null;
  const currentSessionMatch = currentHash
    ? sessions.find((s) => s.deviceTokenHash === currentHash)
    : null;

  const sessionItems: SessionViewItem[] = sessions.map((s) => ({
    id: s.id,
    deviceLabel: s.deviceLabel ?? "Trình duyệt web",
    lastSeenAt: s.lastSeenAt,
    isCurrent: currentHash !== null && s.deviceTokenHash === currentHash,
  }));

  const tabs: Array<{ key: LibraryTab; label: string }> = [
    { key: "books", label: `Sách của tôi (${entitlements.length})` },
    { key: "orders", label: `Lịch sử đơn hàng (${orders.length})` },
    { key: "devices", label: `Thiết bị (${sessions.length}/${maxDevices})` },
  ];

  return (
    <div>
      <header className="mb-6">
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          Không gian học tập cá nhân
        </p>
        <h1 className="font-serif-display mt-1.5 text-3xl font-bold sm:text-4xl">
          Tủ sách của {user.fullName || user.email}
        </h1>
      </header>

      {rawToken && !currentSessionMatch && (
        <div
          className="mb-6 rounded-md border p-4 text-sm"
          style={{
            backgroundColor: "var(--sem-warn-bg)",
            color: "var(--sem-warn-text)",
            borderColor: "var(--store-border)",
          }}
        >
          Tài khoản đã đăng nhập trên thiết bị mới nên phiên này không còn hiệu
          lực (giới hạn tối đa {maxDevices} thiết bị).{" "}
          <Link href="/login?next=/library" className="font-semibold underline">
            Đăng nhập lại
          </Link>
        </div>
      )}

      {/* 3 Navigation Tabs */}
      <nav
        aria-label="Các mục trong Tủ sách"
        className="mb-8 flex flex-wrap gap-2 border-b pb-3"
        style={{ borderColor: "var(--store-border)" }}
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Link
              key={tab.key}
              href={`/library?tab=${tab.key}`}
              className="inline-flex min-h-[44px] items-center rounded-md border px-4 text-xs font-semibold transition-colors sm:text-sm"
              style={
                active
                  ? {
                      backgroundColor: "var(--store-accent)",
                      borderColor: "var(--store-accent)",
                      color: "var(--store-on-accent)",
                    }
                  : {
                      backgroundColor: "var(--store-surface)",
                      borderColor: "var(--store-border)",
                      color: "var(--store-text)",
                    }
              }
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {/* Tab 1: My Books */}
      {activeTab === "books" && (
        <div>
          {entitlements.length === 0 ? (
            <div
              className="rounded-md border p-10 text-center"
              style={{
                backgroundColor: "var(--store-surface)",
                borderColor: "var(--store-border)",
              }}
            >
              <p className="font-serif-display text-2xl font-bold">
                Tủ sách của bạn chưa có cuốn nào
              </p>
              <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
                Hãy đọc thử Chương 1 miễn phí hoặc chọn chuyên khảo phù hợp với
                mục tiêu ôn luyện của bạn.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/books"
                  className="inline-flex min-h-[44px] items-center rounded-md px-5 text-sm font-semibold"
                  style={{
                    backgroundColor: "var(--store-accent)",
                    color: "var(--store-on-accent)",
                  }}
                >
                  Khám phá danh mục
                </Link>
                <Link
                  href="/books/ly-thuyet-do-thi-olympic"
                  className="inline-flex min-h-[44px] items-center rounded-md border px-5 text-sm font-semibold"
                  style={{
                    backgroundColor: "var(--store-surface-subtle)",
                    borderColor: "var(--store-border)",
                    color: "var(--store-text)",
                  }}
                >
                  Đọc thử Chương 1 miễn phí
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {entitlements.map((ent) => {
                const book = bookMap.get(ent.bookId);
                if (!book) return null;
                const series = seriesMap.get(book.seriesId);
                const status = evaluateEntitlementStatus(ent);

                const badgeStyle =
                  status.state === "expired"
                    ? {
                        backgroundColor: "var(--sem-err-bg)",
                        color: "var(--sem-err-text)",
                      }
                    : status.state === "expiring_soon"
                    ? {
                        backgroundColor: "var(--sem-warn-bg)",
                        color: "var(--sem-warn-text)",
                      }
                    : {
                        backgroundColor: "var(--sem-ok-bg)",
                        color: "var(--sem-ok-text)",
                      };

                return (
                  <div
                    key={ent.id}
                    className="flex gap-4 rounded-md border p-4"
                    style={{
                      backgroundColor: "var(--store-surface)",
                      borderColor: "var(--store-border)",
                    }}
                  >
                    <div className="w-24 shrink-0">
                      <BookCover
                        title={book.title}
                        seriesLabel={series?.title ?? "Chuyên khảo"}
                        accentHex={series?.accentHex ?? "var(--s1)"}
                        status={book.status}
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <span
                          className="inline-block rounded px-2 py-0.5 text-[11px] font-semibold"
                          style={badgeStyle}
                        >
                          {status.label}
                        </span>
                        <h2 className="font-serif-display mt-2 line-clamp-2 text-lg font-bold leading-snug">
                          {book.title}
                        </h2>
                        <p
                          className="mt-1 text-xs"
                          style={{ color: "var(--store-muted)" }}
                        >
                          Tiến độ: 0% · Sẵn sàng đọc
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {status.state === "expired" ? (
                          <Link
                            href={`/books/${book.slug}`}
                            className="inline-flex min-h-[44px] items-center rounded-md px-3.5 text-xs font-semibold"
                            style={{
                              backgroundColor: "var(--store-accent)",
                              color: "var(--store-on-accent)",
                            }}
                          >
                            Gia hạn để đọc tiếp
                          </Link>
                        ) : (
                          <>
                            <Link
                              href={`/books/${book.slug}`}
                              className="inline-flex min-h-[44px] items-center rounded-md px-3.5 text-xs font-semibold"
                              style={{
                                backgroundColor: "var(--store-accent)",
                                color: "var(--store-on-accent)",
                              }}
                            >
                              Đọc tiếp
                            </Link>
                            {status.state === "expiring_soon" && (
                              <Link
                                href={`/books/${book.slug}`}
                                className="inline-flex min-h-[44px] items-center rounded-md border px-3 text-xs font-semibold"
                                style={{
                                  backgroundColor: "var(--store-surface-subtle)",
                                  borderColor: "var(--store-border)",
                                  color: "var(--store-text)",
                                }}
                              >
                                Gia hạn ngay
                              </Link>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Order History */}
      {activeTab === "orders" && (
        <div>
          {orders.length === 0 ? (
            <div
              className="rounded-md border p-8 text-center text-sm"
              style={{
                backgroundColor: "var(--store-surface)",
                borderColor: "var(--store-border)",
                color: "var(--store-muted)",
              }}
            >
              Bạn chưa có đơn hàng nào.
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-md border p-4"
                  style={{
                    backgroundColor: "var(--store-surface)",
                    borderColor: "var(--store-border)",
                  }}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code text-xs font-bold">
                        {order.orderCode}
                      </span>
                      <span
                        className="rounded px-2 py-0.5 text-[11px] font-semibold"
                        style={
                          order.status === "confirmed"
                            ? {
                                backgroundColor: "var(--sem-ok-bg)",
                                color: "var(--sem-ok-text)",
                              }
                            : order.status === "rejected_unpaid" ||
                              order.status === "expired"
                            ? {
                                backgroundColor: "var(--sem-err-bg)",
                                color: "var(--sem-err-text)",
                              }
                            : {
                                backgroundColor: "var(--sem-warn-bg)",
                                color: "var(--sem-warn-text)",
                              }
                        }
                      >
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold">
                      {order.snapshotTitle} ({order.snapshotPlanLabel})
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: "var(--store-muted)" }}>
                      Ngày tạo: {new Date(order.createdAt).toLocaleString("vi-VN")}
                    </p>
                  </div>

                  <p className="text-base font-bold tabular-nums">
                    {formatVnd(order.amountVnd)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Devices */}
      {activeTab === "devices" && (
        <DeviceSessionList sessions={sessionItems} maxDevices={maxDevices} />
      )}
    </div>
  );
}
