import ForgotPasswordCard from "@/components/auth/forgot-password-card";
import { Mascot } from "@/components/ui/mascot";

export const metadata = {
  title: "Reset password | Mandarin Flow HSK",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-8 pb-12 pt-4">
      <div className="-mb-7 flex justify-center">
        <Mascot level={2} className="size-28" />
      </div>
      <ForgotPasswordCard />
    </div>
  );
}
