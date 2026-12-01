"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useMemo, useState } from "react";
import type { PricingPlanRecord } from "@/lib/repositories/types";

interface BookPurchaseContextValue {
  plans: PricingPlanRecord[];
  selectedPlan: PricingPlanRecord | null;
  setSelectedPlanId: (id: string) => void;
  buyNotice: string | null;
  handleBuyClick: () => void;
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
  const defaultPlan =
    plans.find((p) => p.isRecommended) ?? plans[0] ?? null;

  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    defaultPlan?.id ?? ""
  );
  const [buyNotice, setBuyNotice] = useState<string | null>(null);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) ?? defaultPlan,
    [plans, selectedPlanId, defaultPlan]
  );

  function handleBuyClick() {
    if (isComingSoon || !selectedPlan) return;
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(currentPath)}`);
      return;
    }
    setBuyNotice(
      `Đã chọn gói "${selectedPlan.label}". Luồng tạo đơn & mã VietQR sẽ được kích hoạt ở Mốc M3.`
    );
  }

  return (
    <BookPurchaseContext.Provider
      value={{
        plans,
        selectedPlan,
        setSelectedPlanId,
        buyNotice,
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
