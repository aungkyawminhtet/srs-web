import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  RESOURCE_DETAIL_LABELS,
  type ResourceArticle,
} from "@/constants/resources";

interface RelatedResourcesSectionProps {
  related: ResourceArticle[];
}

export function RelatedResourcesSection({
  related,
}: RelatedResourcesSectionProps) {
  if (related.length === 0) return null;

  return (
    <div className="mt-20 pt-12 border-t border-slate-200/80 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block mb-1">
          {RESOURCE_DETAIL_LABELS.relatedEyebrow}
        </span>
        <h3 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          {RESOURCE_DETAIL_LABELS.relatedTitle}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {related.map((item) => (
          <Link
            key={item.id}
            href={`/resources/${item.slug}`}
            className={`${item.cardBg} rounded-2xl p-6 border shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${item.badgeBg}`}
                >
                  {item.categoryLabel}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  {item.readTime}
                </span>
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2 group-hover:text-[#0A5C4C] transition-colors leading-snug font-display">
                {item.title}
              </h4>
            </div>

            <div className="pt-3 border-t border-black/5 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 group-hover:text-[#0A5C4C]">
                {RESOURCE_DETAIL_LABELS.readGuideLabel}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-[#0A5C4C]" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
