import {
  tutorCourseSchema,
  tutorResourceSchema,
  type TutorCourse,
  type TutorResource,
} from "@/features/tutor-dashboard/schemas/tutor-workspace-schema";

const changeEvent = "college:tutor-workspace-change";

function storageKey(userId: string, collection: "courses" | "resources") {
  if (!userId) {
    throw new Error("A signed-in tutor account is required.");
  }
  return `college.tutor.${collection}.${userId}`;
}

function readCollection<T>(
  userId: string,
  collection: "courses" | "resources",
  parse: (value: unknown) => T,
) {
  if (typeof window === "undefined") {
    return [];
  }

  const stored = window.sessionStorage.getItem(storageKey(userId, collection));
  if (!stored) {
    return [];
  }

  let value: unknown;
  try {
    value = JSON.parse(stored);
  } catch {
    throw new Error("Saved teaching workspace data could not be read.");
  }

  if (!Array.isArray(value)) {
    throw new Error("Saved teaching workspace data has an invalid format.");
  }

  return value.map(parse);
}

function saveCollection<T>(
  userId: string,
  collection: "courses" | "resources",
  items: T[],
) {
  if (typeof window === "undefined") {
    throw new Error("Teaching workspace drafts can only be saved in a browser session.");
  }

  window.sessionStorage.setItem(storageKey(userId, collection), JSON.stringify(items));
  window.dispatchEvent(new Event(changeEvent));
}

function parseCourse(value: unknown): TutorCourse {
  const result = tutorCourseSchema.safeParse(value);
  if (!result.success) {
    throw new Error("A saved course draft is no longer valid. Edit or remove it to continue.");
  }
  return result.data;
}

function parseResource(value: unknown): TutorResource {
  const result = tutorResourceSchema.safeParse(value);
  if (!result.success) {
    throw new Error("A saved learning resource is no longer valid. Edit or remove it to continue.");
  }
  return result.data;
}

export function getTutorCourses(userId: string) {
  return readCollection(userId, "courses", parseCourse);
}

export function saveTutorCourse(userId: string, course: TutorCourse) {
  const parsed = tutorCourseSchema.safeParse(course);
  if (!parsed.success) {
    throw new Error("The course draft is incomplete or invalid.");
  }
  const courses = getTutorCourses(userId);
  const existingIndex = courses.findIndex((item) => item.id === parsed.data.id);
  if (existingIndex < 0) {
    courses.unshift(parsed.data);
  } else {
    courses[existingIndex] = parsed.data;
  }
  saveCollection(userId, "courses", courses);
}

export function deleteTutorCourse(userId: string, courseId: string) {
  saveCollection(
    userId,
    "courses",
    getTutorCourses(userId).filter((course) => course.id !== courseId),
  );
}

export function getTutorResources(userId: string) {
  return readCollection(userId, "resources", parseResource);
}

export function saveTutorResource(userId: string, resource: TutorResource) {
  const parsed = tutorResourceSchema.safeParse(resource);
  if (!parsed.success) {
    throw new Error("The learning resource is incomplete or invalid.");
  }
  const resources = getTutorResources(userId);
  const existingIndex = resources.findIndex((item) => item.id === parsed.data.id);
  if (existingIndex < 0) {
    resources.unshift(parsed.data);
  } else {
    resources[existingIndex] = parsed.data;
  }
  saveCollection(userId, "resources", resources);
}

export function deleteTutorResource(userId: string, resourceId: string) {
  saveCollection(
    userId,
    "resources",
    getTutorResources(userId).filter((resource) => resource.id !== resourceId),
  );
}

export function subscribeToTutorWorkspace(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener(changeEvent, callback);
  return () => window.removeEventListener(changeEvent, callback);
}
