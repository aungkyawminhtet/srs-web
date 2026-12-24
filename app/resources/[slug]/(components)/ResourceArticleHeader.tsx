import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Clock } from "lucide-react";
import {
  RESOURCE_DETAIL_LABELS,
  type ResourceArticle,
} from "@/constants/resources";

interface ResourceArticleHeaderProps {
  article: ResourceArticle;
}

export function ResourceArticleHeader({ article }: ResourceArticleHeaderProps) {
  return (
    <>
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-8 font-sans">
        <Link href="/" className="hover:text-[#0A5C4C] transition-colors">
          {RESOURCE_DETAIL_LABELS.homeLabel}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <Link
          href="/resources"
          className="hover:text-[#0A5C4C] transition-colors"
        >
          {RESOURCE_DETAIL_LABELS.resourcesLabel}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-800 font-medium truncate max-w-[200px] sm:max-w-none">
          {article.categoryLabel}
        </span>
      </nav>

      {/* Article Header */}
      <header className="space-y-4 mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block">
          {article.categoryLabel.toUpperCase()} •{" "}
          {RESOURCE_DETAIL_LABELS.guideTagSuffix}
        </span>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight leading-[1.15] font-display">
          {article.title}
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 leading-relaxed font-sans">
          {article.description}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 pt-2 font-sans border-t border-slate-200/80">
          <span className="font-semibold text-slate-800">
            By {article.author}
          </span>
          <span>•</span>
          <span>{article.date}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {article.readTime}
          </span>
        </div>
      </header>

      {/* Hero Feature Image */}
      <div className="relative w-full aspect-[16/9] rounded-3xl overflow-hidden shadow-md mb-12 bg-slate-100 border border-slate-200">
        <Image
          src={article.image}
          alt={article.title}
          fill
          priority
          sizes="(max-width: 896px) 100vw, 896px"
          className="object-cover"
        />
      </div>
    </>
  );
}
