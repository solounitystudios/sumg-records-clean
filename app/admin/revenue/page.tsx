import { SourceHold } from "@/components/admin/SourceHold";
export const dynamic = "force-dynamic";
export const metadata = { title: "Revenue — SUMG Admin" };
export default function Page() {
  return <SourceHold title="Revenue" intro="Reported earnings, receipts, fees and expenses are separate." />;
}
