import { bobSummaryForContributor } from "@/lib/catalog/bob-public-credits";
import { CMSProducer } from "@/lib/types";

interface ProducerCardProps {
  producer: CMSProducer;
  index: number;
}

export function ProducerCard({ producer, index }: ProducerCardProps) {
  return (
    <div className="group relative border-b border-white/5 py-7 px-2 flex items-start gap-6 hover:border-white/10 transition-all duration-300 cursor-pointer">
      {/* Index */}
      <span className="text-[11px] tracking-[0.2em] text-white/15 font-mono mt-1 min-w-[2rem]">
        {String(index + 1).padStart(2, "0")}
      </span>

      {/* Main content */}
      <div className="flex-1">
        <div className="flex items-baseline justify-between gap-4 mb-1.5">
          <h3 className="text-lg font-semibold tracking-tight text-white group-hover:text-white transition-colors duration-300">
            {producer.name}
          </h3>
        </div>
        <p className="text-[10px] tracking-[0.15em] uppercase text-white/20 mt-3">
          {bobSummaryForContributor(producer.slug) ? `Credits: ${bobSummaryForContributor(producer.slug)}` : "No track credits published yet."}
        </p>
      </div>

      {/* Hover left accent */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0 h-0 group-hover:w-px group-hover:h-10 bg-white/25 transition-all duration-300" />
    </div>
  );
}
