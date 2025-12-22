// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { createClient } from "rivetkit/client";
import { env } from "~/env";

export type ResearchStatus = "idle" | "coordinating" | "planning" | "researching" | "reporting" | "complete";

export interface ResearchSessionState {
  threadId: string;
  researchTopic: string;
  clarifiedTopic: string;
  observations: string[];
  resources: Array<{ title: string; url: string; content?: string }>;
  planIterations: number;
  currentPlan: {
    title: string;
    steps: Array<{
      title: string;
      step_type: string;
      execution_res?: string;
    }>;
  } | null;
  finalReport: string;
  status: ResearchStatus;
  locale: string;
  autoAcceptedPlan: boolean;
}

// Get Rivet URL from validated environment or use default
const getRivetUrl = () => {
  if (typeof window === "undefined") return "http://localhost:6420";
  // Use validated env variable, fallback to localhost for development
  return env.NEXT_PUBLIC_RIVET_URL || "http://localhost:6420";
};

const RIVET_URL = getRivetUrl();

// Create Rivet client (using any for now since we can't import the registry type directly)
// The client will be properly typed at runtime based on the server's registry
// Configure with namespace to match server configuration
export const rivetClient = typeof window !== "undefined" 
  ? createClient<any>(RIVET_URL, {
      namespace: "trade", // Match the server's namespace configuration
    })
  : null;
