// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { useTranslations } from 'next-intl';

import { LanguageSwitcher } from "~/components/deer-flow/language-switcher";
import { Logo } from "~/components/deer-flow/logo";

export function SiteHeader() {
  return (
    <header className="supports-backdrop-blur:bg-background/80 bg-background/40 sticky top-0 left-0 z-40 flex h-15 w-full flex-col items-center backdrop-blur-lg border-b border-border/40">
      <div className="container flex h-15 items-center justify-between px-6">
        <Logo />
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
