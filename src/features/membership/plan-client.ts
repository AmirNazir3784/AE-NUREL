"use client";

import { useEffect, useState } from "react";
import { memberRequest, type MemberStatus } from "./member-client";
import { resolvePlanTier, type PlanEnforcement } from "@/lib/plan-limits";

// Tool pages learn the visitor's plan from GET /api/membership/access — the
// same endpoint the account dashboard uses. The route answers 404 while
// membership is off, and any failure fails OPEN: the tools keep working
// without limits rather than breaking for free visitors.
let cached: Promise<PlanEnforcement> | null = null;
export function fetchPlanTier(): Promise<PlanEnforcement> {
  if (!cached) {
    cached = memberRequest<MemberStatus>("access")
      .then((status) => resolvePlanTier({ membershipEnabled: true, premium: status.access.premium }))
      .catch(() => resolvePlanTier({ membershipEnabled: false, premium: null }));
  }
  return cached;
}

export function usePlanTier(): PlanEnforcement & { loaded: boolean } {
  const [state, setState] = useState<PlanEnforcement & { loaded: boolean }>({
    tier: "free",
    limitsApply: false,
    loaded: false,
  });
  useEffect(() => {
    let active = true;
    void fetchPlanTier().then((enforcement) => {
      if (active) setState({ ...enforcement, loaded: true });
    });
    return () => {
      active = false;
    };
  }, []);
  return state;
}
