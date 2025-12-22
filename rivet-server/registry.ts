import { actor, setup } from "rivetkit";

// Types matching the Python State class
export interface Plan {
  title: string;
  steps: Array<{
    title: string;
    step_type: string;
    execution_res?: string;
  }>;
}

export interface Resource {
  title: string;
  url: string;
  content?: string;
}

// Research Session Actor - Main actor for each research thread
export const researchSession = actor({
  state: {
    threadId: "",
    researchTopic: "",
    clarifiedTopic: "",
    observations: [] as string[],
    resources: [] as Resource[],
    planIterations: 0,
    currentPlan: null as Plan | null,
    finalReport: "",
    status: "idle" as "idle" | "coordinating" | "planning" | "researching" | "reporting" | "complete",
    locale: "en-US",
    autoAcceptedPlan: false,
  },
  actions: {
    // Initialize a new research session
    initialize: (c, data: { threadId: string; topic: string; locale?: string }) => {
      c.state.threadId = data.threadId;
      c.state.researchTopic = data.topic;
      c.state.locale = data.locale || "en-US";
      c.state.status = "coordinating";
      c.broadcast("sessionInitialized", {
        threadId: c.state.threadId,
        topic: c.state.researchTopic,
      });
      return c.state;
    },

    // Update research topic after clarification
    updateClarifiedTopic: (c, topic: string) => {
      c.state.clarifiedTopic = topic;
      c.broadcast("topicClarified", { topic });
      return c.state;
    },

    // Update current plan
    updatePlan: (c, plan: Plan) => {
      c.state.currentPlan = plan;
      c.state.planIterations++;
      c.broadcast("planUpdated", { plan });
      return c.state;
    },

    // Add observation from research
    addObservation: (c, observation: string) => {
      c.state.observations.push(observation);
      c.broadcast("observationAdded", { observation });
      return c.state;
    },

    // Add resource
    addResource: (c, resource: Resource) => {
      c.state.resources.push(resource);
      c.broadcast("resourceAdded", { resource });
      return c.state;
    },

    // Update status
    updateStatus: (c, status: typeof c.state.status) => {
      c.state.status = status;
      c.broadcast("statusChanged", { status });
      return c.state;
    },

    // Complete report
    completeReport: (c, report: string) => {
      c.state.finalReport = report;
      c.state.status = "complete";
      c.broadcast("reportComplete", { report });
      return c.state;
    },

    // Get current state
    getState: (c) => {
      return c.state;
    },
  },
});

// Setup registry
export const registry = setup({
  use: { researchSession },
});

