// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { TrendingUp, Users, Database, Zap } from "lucide-react";

const stats = [
  {
    icon: Database,
    value: "10M+",
    label: "Market Data Points",
    description: "Real-time price tracking",
  },
  {
    icon: TrendingUp,
    value: "99.9%",
    label: "Accuracy Rate",
    description: "AI-powered analysis",
  },
  {
    icon: Users,
    value: "50K+",
    label: "Active Collectors",
    description: "Trusted by professionals",
  },
  {
    icon: Zap,
    value: "< 2s",
    label: "Response Time",
    description: "Lightning-fast insights",
  },
];

export function StatsSection() {
  return (
    <section className="relative flex w-full flex-col items-center justify-center py-20 md:py-28 px-4 border-y border-border/40">
      <div className="w-full max-w-7xl">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="group flex flex-col items-center text-center"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                  <Icon className="h-7 w-7" />
                </div>
                <div className="mb-2 text-3xl font-bold md:text-4xl lg:text-5xl bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="mb-1 text-sm font-semibold text-foreground md:text-base">
                  {stat.label}
                </div>
                <div className="text-xs text-muted-foreground">
                  {stat.description}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

