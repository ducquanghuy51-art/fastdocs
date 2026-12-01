import { cookies } from "next/headers";
import { StoreFooter } from "@/components/store/StoreFooter";
import { StoreHeader } from "@/components/store/StoreHeader";
import { getCurrentUser } from "@/lib/auth/session";

/**
 * Storefront Route Group Layout with Sticky Header & Footer
 * Khung giao diện Cửa hàng (chứa StoreHeader và StoreFooter)
 */
export default async function StoreGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, cookieStore] = await Promise.all([getCurrentUser(), cookies()]);
  const initialTheme =
    cookieStore.get("fd_store_theme")?.value === "dark" ? "dark" : "light";

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: "var(--store-bg)", color: "var(--store-text)" }}
    >
      <StoreHeader
        user={
          user
            ? {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
              }
            : null
        }
        initialTheme={initialTheme}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {children}
      </main>
      <StoreFooter />
    </div>
  );
}
