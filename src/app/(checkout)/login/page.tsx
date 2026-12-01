import { AuthForm } from "@/components/auth/AuthForm";
import { isMockBackend } from "@/lib/auth/config";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reason?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthForm
      mode="login"
      isMockMode={isMockBackend()}
      nextPath={params.next ?? "/"}
      reason={params.reason}
    />
  );
}
