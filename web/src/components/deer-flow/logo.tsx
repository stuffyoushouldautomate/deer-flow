// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import Image from "next/image";
import Link from "next/link";
import { cn } from "~/lib/utils";

import TradeLogo from "./trade-logo-DWZod7tm.png";

export function Logo({ className, useImage = false }: { className?: string; useImage?: boolean }) {
  if (useImage) {
    return (
      <Image
        src={TradeLogo}
        alt="Trade Pro"
        className={cn("h-auto w-auto object-contain", className)}
        priority
      />
    );
  }

  return (
    <Link
      className={cn(
        "opacity-90 transition-opacity duration-300 hover:opacity-100 font-serif text-xl tracking-tight flex items-center gap-1.5",
        className
      )}
      href="/"
    >
      <span>Trade</span>
      <span className="text-[10px] font-sans font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
        Pro
      </span>
    </Link>
  );
}
