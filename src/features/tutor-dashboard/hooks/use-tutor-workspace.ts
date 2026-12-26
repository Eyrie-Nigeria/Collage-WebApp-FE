"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  TutorCourse,
  TutorResource,
} from "@/features/tutor-dashboard/schemas/tutor-workspace-schema";
import {
  getTutorCourses,
  getTutorResources,
  subscribeToTutorWorkspace,
} from "@/features/tutor-dashboard/services/tutor-workspace-service";

type WorkspaceState = {
  status: "loading" | "ready" | "error";
  courses: TutorCourse[];
  resources: TutorResource[];
  error: string | null;
};

export function useTutorWorkspace(userId: string) {
  const [state, setState] = useState<WorkspaceState>({
    status: "loading",
    courses: [],
    resources: [],
    error: null,
  });

  const refresh = useCallback(() => {
    try {
      setState({
        status: "ready",
        courses: getTutorCourses(userId),
        resources: getTutorResources(userId),
        error: null,
      });
    } catch (error) {
      setState((current) => ({
        ...current,
        status: "error",
        error:
          error instanceof Error
            ? error.message
            : "Your teaching workspace could not be loaded.",
      }));
    }
  }, [userId]);

  useEffect(() => {
    refresh();
    return subscribeToTutorWorkspace(refresh);
  }, [refresh]);

  return { ...state, refresh };
}
