import { requireAdmin } from "@/lib/auth"

export const metadata = { title: "Producer Lab — SUMG Admin" }

export default async function ProducerLabHandoff() {
  await requireAdmin()
  const ready = process.env.PRODUCER_LAB_HANDOFF_READY === "1"
  return (
    <main className="max-w-2xl space-y-6 p-6">
      <h1 className="text-3xl font-semibold">SUMG Producer Lab</h1>
      <p>YouTube publishing and video production are no longer operated by the SUMG Records label website.</p>
      {ready ? (
        <a className="underline" href="https://lab.sumgrecords.com">Open Producer Lab</a>
      ) : (
        <p role="status" className="rounded-md border p-4">Migration hold: the new publishing service is not active. Existing channel connections and upload history have been preserved. No automatic delivery is available from this website.</p>
      )}
    </main>
  )
}
