import { redirect } from "next/navigation";
import { Suspense } from "react";
import LoginCard from "@/components/auth/login-card";
import { Mascot } from "@/components/ui/mascot";
import { getPageError } from "@/lib/auth/messages";
import { getSafeRedirectPath } from "@/lib/auth/redirect";
import { getSessionUserId } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Log in | Mandarin Flow HSK",
  description:
    "Log in to your Mandarin Flow account to keep your streak and study history synchronized.",
};

export default async function LoginPage({ searchParams }) {
  const userId = await getSessionUserId();
  const params = await searchParams;
  const redirectTarget = getSafeRedirectPath(params?.redirect);

  if (userId) {
    redirect(redirectTarget);
  }

  const error = getPageError(params?.error);

  return (
    <div className="space-y-8 pb-12 pt-4">
      <div className="-mb-7 flex justify-center">
        <Mascot level={2} className="size-28" />
      </div>

      <Suspense
        fallback={
          <div className="h-96 w-full max-w-md mx-auto animate-pulse rounded-3xl bg-slate-100" />
        }
      >
        <LoginCard initialError={error} />
      </Suspense>
    </div>
  );
}
