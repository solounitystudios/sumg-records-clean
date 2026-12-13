import Link from "next/link";
import { SourceHold } from "@/components/admin/SourceHold";
export const dynamic = "force-dynamic";
export const metadata = { title: "YouTube Monetization — SUMG Admin" };
export default function Page(){
  return <>
    <SourceHold title="YouTube Monetization" intro="Projected RPM, value and sponsorship estimates do not establish YouTube earnings. Use an authorized channel statement or provider report." />
    <div className="mx-auto max-w-5xl px-6 pb-10 md:px-10">
      <Link className="underline underline-offset-4" href="/admin/youtube/channels">YouTube channel settings</Link>
    </div>
  </>;
}
