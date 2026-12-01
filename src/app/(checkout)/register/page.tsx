import { AuthForm } from "@/components/auth/AuthForm";
import { isMockBackend } from "@/lib/auth/config";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reason?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthForm
      mode="register"
      isMockMode={isMockBackend()}
      nextPath={params.next ?? "/"}
      reason={params.reason}
    />
  );
}
