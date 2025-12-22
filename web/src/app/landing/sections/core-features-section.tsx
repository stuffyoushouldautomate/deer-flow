// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { 
  BarChart3, 
  Search, 
  Brain, 
  Database, 
  FileText,
  Sparkles,
  TrendingUp,
  Shield,
  Zap
} from "lucide-react";
import { useTranslations } from "next-intl";

import { SectionHeader } from "../components/section-header";

const featureIcons = {
  "Comprehensive Market Research": BarChart3,
  "You're In Control": Shield,
  "Premium Intelligence": Brain,
  "Multi-Source Data": Database,
  "Visual Reports": FileText,
};

export function CoreFeatureSection() {
  const t = useTranslations("landing.coreFeatures");
  const features = t.raw("features") as Array<{
    name: string;
    description: string;
  }>;

  return (
    <section className="relative flex w-full flex-col items-center justify-center py-24 md:py-32 px-4">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-transparent" />
      
      <div className="relative z-10 w-full max-w-7xl">
        <SectionHeader
          anchor="core-features"
          title={t("title")}
          description={t("description")}
        />
        
        <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = featureIcons[feature.name as keyof typeof featureIcons] || Sparkles;
            
            return (
              <div
                key={feature.name}
                className="group relative overflow-hidden rounded-2xl border border-border/40 bg-gradient-to-br from-card/80 to-card/40 p-8 backdrop-blur-sm transition-all duration-500 hover:border-border hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1"
                style={{
                  // Use transitionDelay so the hover transition staggers correctly.
                  transitionDelay: `${index * 100}ms`,
                }}
              >
                {/* Gradient Overlay on Hover */}
                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                
                {/* Icon */}
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Icon className="h-6 w-6" />
                </div>
                
                {/* Content */}
                <h3 className="mb-3 text-xl font-semibold tracking-tight text-foreground">
                  {feature.name}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
                
                {/* Decorative Element */}
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br from-primary/20 to-transparent blur-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
