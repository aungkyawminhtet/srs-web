import React from "react";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { ConsultationBanner } from "@/components/shared/ConsultationBanner";
import {
  RESOURCES,
  RESOURCE_CONSULTATION_BANNER,
  RESOURCE_DETAIL_LABELS,
} from "@/constants/resources";
import { ResourceArticleHeader } from "./(components)/ResourceArticleHeader";
import { ResourceEditorialContent } from "./(components)/ResourceEditorialContent";
import { RelatedResourcesSection } from "./(components)/RelatedResourcesSection";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return RESOURCES.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const article = RESOURCES.find((a) => a.slug === slug);
  if (!article) return { title: RESOURCE_DETAIL_LABELS.notFoundMetaTitle };

  return {
    title: `${article.title} | ${RESOURCE_DETAIL_LABELS.metaTitleSuffix}`,
    description: article.description,
  };
}

export default async function ResourceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = RESOURCES.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  // Related articles (all except current)
  const related = RESOURCES.filter((a) => a.slug !== slug).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1 py-10 md:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ResourceArticleHeader article={article} />
          <ResourceEditorialContent article={article} />
          <RelatedResourcesSection related={related} />
        </div>

        {/* Bottom Consultation Banner */}
        <div className="mt-20">
          <ConsultationBanner
            badge={RESOURCE_CONSULTATION_BANNER.badge}
            title={RESOURCE_CONSULTATION_BANNER.title}
            subtitle={RESOURCE_CONSULTATION_BANNER.subtitle}
            buttonText={RESOURCE_CONSULTATION_BANNER.buttonText}
            buttonHref={RESOURCE_CONSULTATION_BANNER.buttonHref}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
