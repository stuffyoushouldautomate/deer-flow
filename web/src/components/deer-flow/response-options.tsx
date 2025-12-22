// Copyright (c) Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { useCallback } from "react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Tooltip } from "./tooltip";

export interface ResponseOption {
  text: string;
  value: string;
  description?: string;
}

interface ResponseOptionsProps {
  options: ResponseOption[];
  onSelect: (option: ResponseOption) => void;
  className?: string;
  disabled?: boolean;
}

export function ResponseOptions({
  options,
  onSelect,
  className,
  disabled = false,
}: ResponseOptionsProps) {
  const handleClick = useCallback(
    (option: ResponseOption) => {
      if (!disabled) {
        onSelect(option);
      }
    },
    [disabled, onSelect],
  );

  if (!options || options.length === 0) return null;

  return (
    <motion.div
      className={cn("mt-4 flex flex-wrap gap-2 w-full", className)}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    >
      {options.map((option, index) => {
        // Truncate to max 50 chars for better button display
        const maxLength = 50;
        const isLong = option.text.length > maxLength;
        const displayText = isLong ? `${option.text.slice(0, maxLength)}...` : option.text;
        
        return (
          <motion.div
            key={`${option.value}-${index}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05, duration: 0.2 }}
            className="w-full sm:w-auto"
          >
            <Tooltip title={isLong ? option.text : undefined}>
              <Button
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => handleClick(option)}
                className={cn(
                  "group relative w-full sm:w-auto h-auto min-h-10 px-4 py-2.5 text-sm font-normal transition-all duration-200",
                  "hover:bg-primary/10 hover:border-primary/50 hover:scale-[1.02]",
                  "active:scale-[0.98]",
                  disabled && "opacity-50 cursor-not-allowed",
                  "text-left justify-start",
                  "max-w-full"
                )}
              >
                <span className="flex items-center gap-2 min-w-0 w-full">
                  <span className="truncate flex-1 text-left">{displayText}</span>
                  <Send
                    className={cn(
                      "h-3.5 w-3.5 opacity-0 transition-opacity duration-200 flex-shrink-0",
                      "group-hover:opacity-60",
                    )}
                  />
                </span>
                {option.description && (
                  <span className="block text-xs text-muted-foreground mt-1 truncate w-full">
                    {option.description}
                  </span>
                )}
              </Button>
            </Tooltip>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

