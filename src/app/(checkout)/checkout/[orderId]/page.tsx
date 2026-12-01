import { notFound, redirect } from "next/navigation";
import { VietQrPanel } from "@/components/checkout/VietQrPanel";
import { getCurrentUser } from "@/lib/auth/session";
import { createRepository } from "@/lib/repositories/local-json-repository";
import {
  COOLDOWN_WINDOW_MS,
  MAX_REJECTED_BEFORE_COOLDOWN,
  applyLazyExpiration,
} from "@/lib/services/order-service";
import { buildVietQrUrl, getVietQrConfig } from "@/lib/vietqr/vietqr";

export const dynamic = "force-dynamic";

export default async function CheckoutOrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const repo = createRepository();
  const user = await getCurrentUser(repo);

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/checkout/${orderId}`)}`);
  }

  const rawOrder = await repo.getOrderById(orderId);
  if (!rawOrder) {
    notFound();
  }
  if (rawOrder.userId !== user.id && user.role !== "admin") {
    notFound();
  }

  const order = await applyLazyExpiration(repo, rawOrder);
  const sinceIso = new Date(Date.now() - COOLDOWN_WINDOW_MS).toISOString();
  const rejectedCount24h = await repo.countRejectedOrdersSince(user.id, sinceIso);

  const cfg = getVietQrConfig();
  const vietqrUrl = buildVietQrUrl({
    amountVnd: order.amountVnd,
    orderCode: order.orderCode,
    config: cfg,
  });

  let backHref = "/books";
  if (order.targetType === "book" && order.bookId) {
    const book = await repo.getBookById(order.bookId);
    if (book) backHref = `/books/${book.slug}`;
  } else if (order.targetType === "combo" && order.comboId) {
    const combo = await repo.getComboById(order.comboId);
    if (combo) backHref = `/combos/${combo.slug}`;
  }

  return (
    <VietQrPanel
      initialOrder={order}
      vietqrUrl={vietqrUrl}
      bankId={cfg.bankId}
      accountNo={cfg.accountNo}
      accountName={cfg.accountName}
      isCooldownActive={rejectedCount24h >= MAX_REJECTED_BEFORE_COOLDOWN}
      backHref={backHref}
    />
  );
}
