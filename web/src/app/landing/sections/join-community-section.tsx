// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { ChevronRight, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { AuroraText } from "~/components/magicui/aurora-text";
import { Button } from "~/components/ui/button";
import { env } from "~/env";

import { SectionHeader } from "../components/section-header";

export function JoinCommunitySection() {
  const t = useTranslations("landing.joinCommunity");
  return (
    <section className="relative flex w-full flex-col items-center justify-center py-24 md:py-32 px-4">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/30 to-transparent" />
      
      <div className="relative z-10 w-full max-w-4xl">
        <SectionHeader
          anchor="get-started"
          title={
            <AuroraText colors={["#D4AF37", "#C9A961", "#B8945F"]}>
              {t("title")}
            </AuroraText>
          }
          description={t("description")}
        />
        
        <div className="mt-12 flex flex-col items-center gap-6">
          <Button 
            className="group relative text-lg px-10 py-7 h-auto font-medium tracking-wide border-2 border-primary/50 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 backdrop-blur-sm hover:from-primary/20 hover:via-primary/10 hover:to-primary/20 hover:border-primary transition-all duration-300 rounded-full shadow-lg hover:shadow-xl hover:scale-105" 
            size="lg" 
            variant="outline"
            asChild
          >
            <Link href={env.NEXT_PUBLIC_STATIC_WEBSITE_ONLY ? "#" : "/chat"}>
              {t("contributeNow")}
              <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
          
          <p className="text-center text-sm text-muted-foreground max-w-md">
            No credit card required • Start researching in seconds • Cancel anytime
          </p>
        </div>
      </div>
    </section>
  );
}
