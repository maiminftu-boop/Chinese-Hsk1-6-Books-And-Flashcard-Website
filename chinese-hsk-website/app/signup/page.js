import { redirect } from "next/navigation";
import { Suspense } from "react";
import SignupCard from "@/components/auth/signup-card";
import { Mascot } from "@/components/ui/mascot";
import { getPageError } from "@/lib/auth/messages";
import { getSafeRedirectPath } from "@/lib/auth/redirect";
import { getSessionUserId } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Create Account | Mandarin Flow HSK",
  description:
    "Create an account to save your Mandarin vocabulary, track daily study streaks, and sync progress.",
};

export default async function SignupPage({ searchParams }) {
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
        <Mascot level={1} className="size-28" />
      </div>

      <Suspense
        fallback={
          <div className="h-96 w-full max-w-md mx-auto animate-pulse rounded-3xl bg-slate-100" />
        }
      >
        <SignupCard initialError={error} />
      </Suspense>
    </div>
  );
}
