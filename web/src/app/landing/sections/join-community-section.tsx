// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { AuroraText } from "~/components/magicui/aurora-text";
import { Button } from "~/components/ui/button";
import { env } from "~/env";

import { SectionHeader } from "../components/section-header";

export function JoinCommunitySection() {
  const t = useTranslations("landing.joinCommunity");
  return (
    <section className="flex w-full flex-col items-center justify-center pb-24 px-4">
      <SectionHeader
        anchor="get-started"
        title={
          <AuroraText colors={["#D4AF37", "#C9A961", "#B8945F"]}>
            {t("title")}
          </AuroraText>
        }
        description={t("description")}
      />
      <Button 
        className="text-lg px-8 py-6 h-auto font-light tracking-wide border border-border/50 bg-background/80 backdrop-blur-sm hover:bg-background/90 transition-all" 
        size="lg" 
        variant="outline"
        asChild
      >
        <Link href={env.NEXT_PUBLIC_STATIC_WEBSITE_ONLY ? "#" : "/chat"}>
          {t("contributeNow")} <ChevronRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </section>
  );
}
