// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from 'next-intl';

import { AuroraText } from "~/components/magicui/aurora-text";
import { FlickeringGrid } from "~/components/magicui/flickering-grid";
import { Button } from "~/components/ui/button";
import { env } from "~/env";

export function Jumbotron() {
  const t = useTranslations('hero');
  const tCommon = useTranslations('common');
  
  return (
    <section className="flex min-h-[95vh] w-full flex-col items-center justify-center pb-15 bg-gradient-to-b from-background via-background/95 to-background">
      <FlickeringGrid
        id="trade-hero-bg"
        className={`absolute inset-0 z-0 [mask-image:radial-gradient(800px_circle_at_center,white,transparent)]`}
        squareSize={4}
        gridGap={4}
        color="#D4AF37"
        maxOpacity={0.05}
        flickerChance={0.03}
      />
      <div className="relative z-10 flex flex-col items-center justify-center gap-12 px-4">
        <div className="text-center space-y-6">
          <h1 className="text-center text-5xl font-serif font-light tracking-tight md:text-7xl lg:text-8xl">
            <span className="bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
              {t('title')}{" "}
            </span>
            <AuroraText className="font-serif">{t('subtitle')}</AuroraText>
          </h1>
          <p className="max-w-3xl mx-auto p-2 text-center text-base opacity-80 md:text-xl font-light leading-relaxed">
            {t('description')}
          </p>
        </div>
        <div className="flex gap-4 mt-4">
          <Button 
            className="text-base md:text-lg px-10 py-7 h-auto font-light tracking-wide bg-foreground text-background hover:bg-foreground/90 transition-all rounded-full shadow-lg hover:shadow-xl" 
            size="lg" 
            asChild
          >
            <Link
              href={env.NEXT_PUBLIC_STATIC_WEBSITE_ONLY ? "#" : "/chat"}
            >
              {tCommon('getStarted')} <ChevronRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
      <div className="absolute bottom-12 flex text-xs opacity-40 font-light tracking-wide">
        <p>{t('footnote')}</p>
      </div>
    </section>
  );
}
