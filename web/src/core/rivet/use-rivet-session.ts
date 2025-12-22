// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import { useEffect, useState } from "react";
import { rivetClient, type ResearchSessionState, type ResearchStatus } from "./rivet-client";
import { useStore } from "../store/store";

export function useRivetSession() {
  const threadId = useStore((state) => state.threadId);
  const [sessionState, setSessionState] = useState<ResearchSessionState | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!threadId || !rivetClient) {
      setSessionState(null);
      setIsConnected(false);
      return;
    }

    let connection: { on: (event: string, handler: (data?: any) => void) => void; disconnect?: () => void } | null = null;
    let isMounted = true;

    const connect = async () => {
      try {
        const session = rivetClient.researchSession.getOrCreate([threadId]);
        
        // Get initial state
        const initialState = await session.getState();
        if (isMounted) {
          setSessionState(initialState);
          setIsConnected(true);
          setError(null);
        }

        // Connect for real-time updates
        connection = session.connect();
        
        // Listen to all events
        connection.on("sessionInitialized", (data) => {
          if (isMounted) {
            void session.getState().then(state => setSessionState(state));
          }
        });

        connection.on("topicClarified", () => {
          if (isMounted) {
            void session.getState().then(state => setSessionState(state));
          }
        });

        connection.on("planUpdated", () => {
          if (isMounted) {
            void session.getState().then(state => setSessionState(state));
          }
        });

        connection.on("observationAdded", () => {
          if (isMounted) {
            void session.getState().then(state => setSessionState(state));
          }
        });

        connection.on("resourceAdded", () => {
          if (isMounted) {
            void session.getState().then(state => setSessionState(state));
          }
        });

        connection.on("statusChanged", (data: { status: ResearchStatus }) => {
          if (isMounted) {
            void session.getState().then(state => setSessionState(state));
          }
        });

        connection.on("reportComplete", () => {
          if (isMounted) {
            void session.getState().then(state => setSessionState(state));
          }
        });

      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err : new Error(String(err)));
          setIsConnected(false);
        }
      }
    };

    void connect();

    return () => {
      isMounted = false;
      if (connection) {
        connection.disconnect?.();
      }
    };
  }, [threadId]);

  return {
    sessionState,
    isConnected,
    error,
    status: sessionState?.status ?? "idle",
  };
}

