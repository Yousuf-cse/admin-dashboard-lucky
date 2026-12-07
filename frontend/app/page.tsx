import { AdminLoginClient } from "@/components/AdminLoginClient";
import { ActiveSessionBanner } from "@/components/auth/ActiveSessionBanner";

export default function HomePage() {
  return <AdminLoginClient sessionBanner={<ActiveSessionBanner />} />;
}
