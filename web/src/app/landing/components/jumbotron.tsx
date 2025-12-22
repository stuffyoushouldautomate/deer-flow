// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { ChevronRight, Sparkles } from "lucide-react";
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
    <section className="relative flex min-h-[90vh] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-background via-background/98 to-background">
      {/* Enhanced Background Effects */}
      <FlickeringGrid
        id="trade-hero-bg"
        className="absolute inset-0 z-0 [mask-image:radial-gradient(1000px_circle_at_center,white,transparent)]"
        squareSize={4}
        gridGap={4}
        color="#D4AF37"
        maxOpacity={0.08}
        flickerChance={0.02}
      />
      
      {/* Gradient Orbs */}
      <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-gradient-to-r from-primary/20 via-primary/10 to-transparent blur-3xl" />
      <div className="absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-gradient-to-l from-primary/20 via-primary/10 to-transparent blur-3xl" />
      
      {/* Main Content */}
      <div className="relative z-10 flex w-full max-w-7xl flex-col items-center justify-center gap-8 px-4 py-20 md:gap-12">
        {/* Badge */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/50 bg-background/60 px-4 py-2 text-xs font-medium backdrop-blur-sm">
          <Sparkles className="h-3 w-3 text-primary" />
          <span className="text-muted-foreground">Premium Market Intelligence</span>
        </div>

        {/* Hero Title */}
        <div className="text-center space-y-6">
          <h1 className="text-center text-4xl font-serif font-light tracking-tight md:text-6xl lg:text-7xl xl:text-8xl">
            <span className="block bg-gradient-to-r from-foreground via-foreground/95 to-foreground/85 bg-clip-text text-transparent">
              {t('title')}
            </span>
            <AuroraText className="block font-serif mt-2">
              {t('subtitle')}
            </AuroraText>
          </h1>
          
          {/* Description */}
          <p className="mx-auto max-w-2xl text-center text-base leading-relaxed text-muted-foreground md:text-lg lg:text-xl">
            {t('description')}
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Button 
            className="group relative text-base md:text-lg px-8 py-6 h-auto font-medium tracking-wide bg-foreground text-background hover:bg-foreground/90 transition-all duration-300 rounded-full shadow-lg hover:shadow-2xl hover:scale-105" 
            size="lg" 
            asChild
          >
            <Link
              href={env.NEXT_PUBLIC_STATIC_WEBSITE_ONLY ? "#" : "/chat"}
            >
              {tCommon('getStarted')}
              <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
          
          <Button 
            variant="outline"
            className="text-base md:text-lg px-8 py-6 h-auto font-medium tracking-wide border-2 border-border/50 bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-all duration-300 rounded-full"
            size="lg"
            asChild
          >
            <Link href="#core-features">
              {tCommon('learnMore')}
            </Link>
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            <span>Real-time Market Data</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-blue-500" />
            <span>AI-Powered Analysis</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span>Trusted by Collectors</span>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-xs text-muted-foreground/60">
        <p className="font-light tracking-wide">{t('footnote')}</p>
        <div className="h-8 w-px bg-gradient-to-b from-border/50 to-transparent" />
      </div>
    </section>
  );
}
