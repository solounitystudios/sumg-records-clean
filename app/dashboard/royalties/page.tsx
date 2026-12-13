import { SourceHold } from "@/components/admin/SourceHold";
import { requireAuth } from "@/lib/auth";
export const dynamic = "force-dynamic";
export const metadata = { title: "Royalties — Artist Dashboard" };
export default async function DashboardRoyaltiesPage() {
  await requireAuth();
  return <SourceHold artist title="Royalties" intro="Earnings and stream counts are withheld until the underlying statements are verified." />;
}
