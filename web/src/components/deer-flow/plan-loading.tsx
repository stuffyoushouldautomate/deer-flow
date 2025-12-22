// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { motion } from "framer-motion";
import { FileText, Sparkles } from "lucide-react";
import { cn } from "~/lib/utils";

export function PlanLoading({ className }: { className?: string }) {
  return (
    <div className={cn("w-full px-2 sm:px-4", className)}>
      <motion.div
        className="w-full rounded-xl border border-border/40 bg-card/50 backdrop-blur-sm p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header skeleton */}
        <div className="mb-6 flex items-center gap-3">
          <motion.div
            className="rounded-lg bg-primary/10 p-2"
            animate={{
              scale: [1, 1.05, 1],
              opacity: [0.6, 1, 0.6],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <FileText className="h-5 w-5 text-primary" />
          </motion.div>
          <div className="flex-1 space-y-2">
            <motion.div
              className="h-5 w-48 rounded bg-muted"
              animate={{
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <motion.div
              className="h-4 w-32 rounded bg-muted"
              animate={{
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: 0.2,
                ease: "easeInOut",
              }}
            />
          </div>
        </div>

        {/* Steps skeleton */}
        <div className="space-y-4 border-l-2 border-primary/20 pl-6">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="space-y-2"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex items-center gap-2">
                <motion.div
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10"
                  animate={{
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                >
                  <Sparkles className="h-3 w-3 text-primary" />
                </motion.div>
                <motion.div
                  className="h-5 w-64 rounded bg-muted"
                  animate={{
                    opacity: [0.5, 1, 0.5],
                    width: ["64", "72", "64"],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.15,
                    ease: "easeInOut",
                  }}
                />
              </div>
              <motion.div
                className="ml-8 h-4 w-full rounded bg-muted/50"
                animate={{
                  opacity: [0.4, 0.7, 0.4],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.1,
                }}
              />
            </motion.div>
          ))}
        </div>

        {/* Status text */}
        <motion.div
          className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <motion.span
            animate={{
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
            }}
          >
            Crafting research plan...
          </motion.span>
        </motion.div>
      </motion.div>
    </div>
  );
}

