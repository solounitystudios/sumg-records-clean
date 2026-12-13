import type { ListeningDestination } from "@/lib/catalog/listening";

export function OfficialListening({ links, label }: {
  links: ListeningDestination[];
  label: string;
}) {
  if (!links.length) return null;
  return (
    <nav aria-label={label} className="mt-6 flex flex-wrap items-center gap-2.5">
      {links.map(({ name, href }, index) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer"
          className={`inline-flex min-h-11 items-center gap-2 border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3da99] ${index === 0 ? "border-[#e6c77b] bg-[#e6c77b] text-black hover:bg-[#f3da99]" : "border-white/40 bg-black/80 text-white hover:border-white"}`}>
          {name}<span aria-hidden="true">↗</span>
        </a>
      ))}
    </nav>
  );
}
