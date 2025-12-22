// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Logo } from "~/components/deer-flow/logo";
import { useStore } from "~/core/store";
import { cn } from "~/lib/utils";

export function Welcome({ className }: { className?: string }) {
  const t = useTranslations("chat.welcome");
  const [dismissed, setDismissed] = useState(false);
  const messageCount = useStore((state) => state.messageIds.length);
  const responding = useStore((state) => state.responding);

  // Auto-dismiss when chat starts
  useEffect(() => {
    if (messageCount > 0 || responding) {
      setDismissed(true);
    }
  }, [messageCount, responding]);

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          className={cn("flex flex-col items-center gap-4 mb-8", className)}
          style={{ transition: "all 0.2s ease-out" }}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <div className="w-full flex justify-center">
            <Logo useImage className="h-12" />
          </div>
          <h3 className="text-center text-3xl font-medium flex items-center justify-center gap-2">
            <span>{t("greeting")}</span>
            <span className="text-[10px] font-sans font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
              Pro
            </span>
          </h3>
          <div className="text-muted-foreground px-4 text-center text-lg">
            {t("description")}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
