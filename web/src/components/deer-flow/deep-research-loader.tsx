// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { motion } from "framer-motion";
import { Search, TrendingUp, BarChart3, Sparkles, FileText, CheckCircle2 } from "lucide-react";
import { cn } from "~/lib/utils";
import type { ResearchStatus as RivetStatus } from "~/core/rivet/rivet-client";
import { ImageGallery } from "./image-gallery";

type ResearchStatus = "planning" | "researching" | "analyzing" | "generating";

// Map Rivet status to loader status
function mapRivetStatusToLoaderStatus(rivetStatus: RivetStatus): ResearchStatus {
  switch (rivetStatus) {
    case "coordinating":
    case "planning":
      return "planning";
    case "researching":
      return "researching";
    case "reporting":
      return "generating";
    case "complete":
      return "generating";
    default:
      return "researching";
  }
}

export function DeepResearchLoader({ 
  className,
  status,
  rivetStatus,
  sessionState,
}: { 
  className?: string;
  status?: ResearchStatus;
  rivetStatus?: RivetStatus;
  sessionState?: import("~/core/rivet/rivet-client").ResearchSessionState | null;
}) {
  // Use Rivet status if provided, otherwise fall back to prop status
  const loaderStatus = rivetStatus 
    ? mapRivetStatusToLoaderStatus(rivetStatus)
    : (status ?? "researching");
  
  // Get current step from Rivet state
  const currentStep = sessionState?.currentPlan?.steps?.find(
    step => !step.execution_res
  );
  const completedSteps = sessionState?.currentPlan?.steps?.filter(
    step => step.execution_res
  )?.length ?? 0;
  const totalSteps = sessionState?.currentPlan?.steps?.length ?? 0;
  // Get dynamic subtitle based on current step
  const getSubtitle = () => {
    if (currentStep) {
      return `Working on: ${currentStep.title}`;
    }
    if (completedSteps > 0 && totalSteps > 0) {
      return `Completed ${completedSteps} of ${totalSteps} research steps...`;
    }
    return "Processing your request...";
  };

  const statusConfig = {
    planning: {
      title: "Creating Research Plan",
      subtitle: currentStep ? `Planning: ${currentStep.title}` : "Analyzing your request and structuring the approach...",
      icon: FileText,
      steps: [
        { label: "Understanding Request", icon: Search, delay: 0 },
        { label: "Structuring Plan", icon: FileText, delay: 0.2 },
      ],
    },
    researching: {
      title: "Gathering Market Data",
      subtitle: getSubtitle(),
      icon: Search,
      steps: sessionState?.currentPlan?.steps?.map((step, index) => ({
        label: step.title,
        icon: step.step_type === "RESEARCH" ? Search : step.step_type === "ANALYSIS" ? BarChart3 : TrendingUp,
        delay: index * 0.3,
        isCompleted: !!step.execution_res,
        isCurrent: !step.execution_res && index === completedSteps,
      })) ?? [
        { label: "Price Analysis", icon: TrendingUp, delay: 0, isCompleted: false, isCurrent: false },
        { label: "Market Trends", icon: BarChart3, delay: 0.3, isCompleted: false, isCurrent: false },
        { label: "Card Valuation", icon: Sparkles, delay: 0.6, isCompleted: false, isCurrent: false },
      ],
    },
    analyzing: {
      title: "Analyzing Data",
      subtitle: getSubtitle(),
      icon: BarChart3,
      steps: [
        { label: "Data Processing", icon: TrendingUp, delay: 0, isCompleted: false, isCurrent: false },
        { label: "Trend Analysis", icon: BarChart3, delay: 0.3, isCompleted: false, isCurrent: false },
        { label: "Insight Generation", icon: Sparkles, delay: 0.6, isCompleted: false, isCurrent: false },
      ],
    },
    generating: {
      title: "Generating Report",
      subtitle: "Compiling findings into comprehensive analysis...",
      icon: FileText,
      steps: [
        { label: "Compiling Data", icon: TrendingUp, delay: 0, isCompleted: false, isCurrent: false },
        { label: "Writing Report", icon: FileText, delay: 0.3, isCompleted: false, isCurrent: false },
        { label: "Finalizing", icon: CheckCircle2, delay: 0.6, isCompleted: false, isCurrent: false },
      ],
    },
  };

  const config = statusConfig[loaderStatus];
  const Icon = config.icon;

  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4", className)}>
      <div className="relative w-full max-w-md">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-3xl blur-3xl animate-pulse" />
        
        {/* Main container */}
        <div className="relative bg-card/80 backdrop-blur-sm border border-border/40 rounded-3xl p-8 shadow-2xl">
          {/* Icon animation */}
          <div className="flex justify-center mb-6">
            <motion.div
              className="relative"
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl" />
                <div className="relative bg-gradient-to-br from-primary/30 to-primary/10 rounded-full p-4">
                  <Icon className="h-8 w-8 text-primary" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Status text */}
          <motion.div
            className="text-center mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-lg font-semibold mb-2">{config.title}</h3>
            <motion.p 
              className="text-sm text-muted-foreground"
              key={config.subtitle} // Re-animate when subtitle changes
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {config.subtitle}
            </motion.p>
          </motion.div>

          {/* Progress indicators */}
          <div className="space-y-3">
            {config.steps.map((item, index) => {
              const isCompleted = (item as any).isCompleted ?? false;
              const isCurrent = (item as any).isCurrent ?? false;
              
              return (
                <motion.div
                  key={`${item.label}-${index}`}
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: item.delay, duration: 0.5 }}
                >
                  <div className="relative">
                    <item.icon 
                      className={`h-5 w-5 transition-colors ${
                        isCompleted 
                          ? "text-green-500" 
                          : isCurrent 
                          ? "text-primary" 
                          : "text-muted-foreground"
                      }`} 
                    />
                    {isCurrent && (
                      <motion.div
                        className="absolute inset-0 bg-primary/30 rounded-full"
                        animate={{
                          scale: [1, 1.5, 1],
                          opacity: [0.5, 0, 0.5],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                        }}
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className={`text-sm font-medium transition-colors ${
                      isCompleted 
                        ? "text-green-600 dark:text-green-400" 
                        : isCurrent 
                        ? "text-foreground" 
                        : "text-muted-foreground"
                    }`}>
                      {item.label}
                      {isCompleted && " ✓"}
                    </div>
                    <div className="h-1 bg-border rounded-full overflow-hidden mt-1">
                      {isCompleted ? (
                        <motion.div
                          className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full"
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{
                            duration: 0.6,
                            ease: "easeOut",
                          }}
                        />
                      ) : isCurrent ? (
                        <motion.div
                          className="h-full bg-gradient-to-r from-primary to-primary/50 rounded-full"
                          initial={{ width: "0%" }}
                          animate={{ 
                            width: ["0%", "30%", "60%", "85%", "95%", "100%"],
                          }}
                          transition={{
                            duration: 12, // Much slower - 12 seconds for full cycle
                            repeat: Infinity,
                            ease: "easeInOut",
                            times: [0, 0.2, 0.4, 0.6, 0.8, 1],
                          }}
                        />
                      ) : (
                        <div className="h-full bg-border rounded-full" style={{ width: "0%" }} />
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Floating particles */}
          <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-primary/40 rounded-full"
                style={{
                  left: `${20 + i * 15}%`,
                  top: `${30 + (i % 3) * 20}%`,
                }}
                animate={{
                  y: [0, -20, 0],
                  opacity: [0.4, 0.8, 0.4],
                  scale: [1, 1.5, 1],
                }}
                transition={{
                  duration: 2 + i * 0.3,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          {/* Image Gallery Container - Separate from main loader */}
          {images && images.length > 0 && (
            <div className="mt-6 pt-6 border-t border-border/40">
              <ImageGallery
                images={images}
                maxVisible={8}
                showInLoader={true}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

