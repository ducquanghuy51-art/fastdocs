"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useMemo, useState } from "react";
import { ClientApiError, apiFetch } from "@/lib/api/client";
import type { OrderRecord, PricingPlanRecord } from "@/lib/repositories/types";

interface BookPurchaseContextValue {
  plans: PricingPlanRecord[];
  selectedPlan: PricingPlanRecord | null;
  setSelectedPlanId: (id: string) => void;
  buyNotice: string | null;
  buyError: string | null;
  submitting: boolean;
  handleBuyClick: () => Promise<void>;
  isComingSoon: boolean;
  readTrialHref: string | null;
}

const BookPurchaseContext = createContext<BookPurchaseContextValue | null>(null);

export function BookPurchaseProvider({
  children,
  plans,
  isAuthenticated,
  currentPath,
  isComingSoon,
  readTrialHref,
}: {
  children: React.ReactNode;
  plans: PricingPlanRecord[];
  isAuthenticated: boolean;
  currentPath: string;
  isComingSoon: boolean;
  readTrialHref: string | null;
}) {
  const router = useRouter();
  const defaultPlan = plans.find((p) => p.isRecommended) ?? plans[0] ?? null;

  const [selectedPlanId, setSelectedPlanId] = useState<string>(defaultPlan?.id ?? "");
  const [buyNotice, setBuyNotice] = useState<string | null>(null);
  const [buyError, setBuyError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) ?? defaultPlan,
    [plans, selectedPlanId, defaultPlan]
  );

  async function handleBuyClick() {
    if (isComingSoon || !selectedPlan || submitting) return;
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(currentPath)}`);
      return;
    }

    setSubmitting(true);
    setBuyError(null);
    setBuyNotice(null);

    try {
      const data = await apiFetch<{ order: OrderRecord; vietqrUrl: string }>(
        "/api/orders",
        {
          method: "POST",
          body: JSON.stringify({ planId: selectedPlan.id }),
        }
      );
      router.push(`/checkout/${data.order.id}`);
    } catch (err) {
      if (err instanceof ClientApiError) {
        if (err.code === "UNAUTHENTICATED" || err.code === "DEVICE_REVOKED") {
          router.push(
            `/login?next=${encodeURIComponent(currentPath)}${
              err.code === "DEVICE_REVOKED" ? "&reason=device_revoked" : ""
            }`
          );
          return;
        }
        setBuyError(err.message);
      } else {
        setBuyError("Không thể khởi tạo đơn hàng. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <BookPurchaseContext.Provider
      value={{
        plans,
        selectedPlan,
        setSelectedPlanId,
        buyNotice,
        buyError,
        submitting,
        handleBuyClick,
        isComingSoon,
        readTrialHref,
      }}
    >
      {children}
    </BookPurchaseContext.Provider>
  );
}

export function useBookPurchase() {
  const ctx = useContext(BookPurchaseContext);
  if (!ctx) {
    throw new Error("useBookPurchase must be used inside BookPurchaseProvider");
  }
  return ctx;
}
