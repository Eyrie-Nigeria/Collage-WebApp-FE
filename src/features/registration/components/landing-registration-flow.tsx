"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { academicLevels } from "@/features/community/data/academic-levels";
import { medicalSchools } from "@/features/community/data/medical-schools";
import { learningFormats } from "@/features/onboarding/data/learning-formats";
import { learningInterests } from "@/features/onboarding/data/learning-interests";
import {
  onboardingSchema,
  type OnboardingInput,
} from "@/features/onboarding/schemas/onboarding-schema";
import {
  educatorRoles,
  targetAudiences,
  teachingSubjects,
} from "@/features/profiles/data/tutorial-master-options";
import { emptyTutorialMasterProfile } from "@/features/profiles/data/tutorial-master-profile-defaults";
import {
  tutorialMasterProfileSchema,
  type TutorialMasterProfileInput,
} from "@/features/profiles/schemas/tutorial-master-profile-schema";
import {
  accountDetailsSchema,
  educatorExpertiseStepSchema,
  educatorProfileStepSchema,
  studentInterestStepSchema,
  studentSchoolStepSchema,
  type RegistrationRole,
} from "@/features/registration/schemas/registration-schema";
import {
  getRegistrationProgress,
  saveEducatorRegistrationProgress,
  saveStudentRegistrationProgress,
} from "@/features/registration/services/registration-profile-service";
import { createCollegeAccount } from "@/features/auth/services/sign-up-service";
import { safeInternalRedirect } from "@/features/auth/utils/redirect";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type RegistrationValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  student: OnboardingInput;
  educator: TutorialMasterProfileInput;
};

type FormIssue = {
  path: PropertyKey[];
  message: string;
};

const emptyStudentProfile: OnboardingInput = {
  fullName: "",
  preferredName: "",
  email: "",
  phone: "",
  profilePhoto: "",
  schoolId: "",
  academicLevel: "",
  interests: [],
  preferredSubjects: [],
  helpSubjects: [],
  learningFormats: [],
  introduction: "",
};

const initialValues: RegistrationValues = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  student: emptyStudentProfile,
  educator: emptyTutorialMasterProfile,
};

const educatorProgressLabels = [
  "Choose role",
  "Create account",
  "Teaching expertise",
  "About your teaching",
  "Review",
] as const;
const studentProgressLabels = [
  "Choose role",
  "Create account",
  "Medical school",
  "Learning interests",
  "Review",
] as const;

function dashboardPath(role: RegistrationRole) {
  return role === "student" ? "/community" : "/tutor";
}

function showIssues(
  issues: readonly FormIssue[],
  setFieldErrors: (errors: Record<string, string>) => void,
  prefix = "",
) {
  const next: Record<string, string> = {};
  for (const issue of issues) {
    const path = [prefix, ...issue.path].filter(Boolean).join(".");
    if (path && !next[path]) {
      next[path] = issue.message;
    }
  }
  setFieldErrors(next);
  return Object.values(next)[0] ?? "Check the highlighted information and try again.";
}

function fieldError(errors: Record<string, string>, name: string) {
  return errors[name] ? (
    <p role="alert" className="text-sm text-destructive">{errors[name]}</p>
  ) : null;
}

function ChoiceChip({
  checked,
  children,
  onClick,
}: {
  checked: boolean;
  children: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        checked
          ? "border-primary bg-accent text-accent-foreground"
          : "border-border bg-background text-foreground hover:border-primary/40"
      }`}
    >
      {children}
    </button>
  );
}

export function LandingRegistrationFlow({
  selectedRole,
  setSelectedRole,
  next,
  onSwitchToLogin,
  onDirtyChange,
  onClose,
}: {
  selectedRole: RegistrationRole | null;
  setSelectedRole: (role: RegistrationRole) => void;
  next: string | null;
  onSwitchToLogin: () => void;
  onDirtyChange: (dirty: boolean) => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState(() =>
    isSupabaseConfigured(),
  );
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [hasAccount, setHasAccount] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [schoolSearch, setSchoolSearch] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const checkedSession = useRef(false);
  const {
    register,
    getValues,
    setValue,
    reset,
    subscribe,
    control,
  } = useForm<RegistrationValues>({
    defaultValues: initialValues,
    shouldUnregister: false,
    mode: "onTouched",
  });
  const values = useWatch({ control });

  useEffect(() => {
    const unsubscribe = subscribe({
      formState: { isDirty: true },
      callback: ({ isDirty }) => {
        onDirtyChange(Boolean(isDirty));
      },
    });
    return () => unsubscribe();
  }, [onDirtyChange, subscribe]);

  useEffect(() => {
    if (checkedSession.current) {
      return;
    }
    checkedSession.current = true;
    if (!isSupabaseConfigured()) {
      return;
    }

    let active = true;
    getRegistrationProgress()
      .then((progress) => {
        if (!active || !progress) {
          return;
        }

        setHasAccount(true);
        setSelectedRole(progress.role);
        if (progress.onboardingComplete) {
          onClose();
          router.replace(safeInternalRedirect(next, dashboardPath(progress.role)));
          return;
        }

        const student = {
          ...emptyStudentProfile,
          ...progress.studentProfile,
          fullName: progress.fullName,
          email: progress.email,
        };
        const educator = {
          ...emptyTutorialMasterProfile,
          ...progress.educatorProfile,
          fullName: progress.fullName,
          email: progress.email,
        };
        reset({
          ...initialValues,
          fullName: progress.fullName,
          email: progress.email,
          student,
          educator,
        });

        if (
          progress.role === "student" &&
          student.schoolId &&
          student.academicLevel
        ) {
          setStep(3);
        } else if (
          progress.role === "tutorial_master" &&
          educator.subjects?.length &&
          educator.academicLevels?.length &&
          educator.teachingFormats?.length
        ) {
          setStep(3);
        } else {
          setStep(2);
        }
        onDirtyChange(false);
      })
      .catch(() => {
        if (active) {
          setFormError("Your College profile could not be loaded. Please try again.");
        }
      })
      .finally(() => {
        if (active) {
          setLoadingProgress(false);
        }
      });

    return () => {
      active = false;
    };
  }, [next, onClose, onDirtyChange, reset, router, setSelectedRole]);

  const account = {
    fullName: values.fullName ?? "",
    email: values.email ?? "",
    password: values.password ?? "",
    confirmPassword: values.confirmPassword ?? "",
  };
  const student = values.student ?? emptyStudentProfile;
  const educator = values.educator ?? emptyTutorialMasterProfile;
  const progressLabels =
    selectedRole === "student" ? studentProgressLabels : educatorProgressLabels;
  const filteredSchools = medicalSchools.filter((school) =>
    `${school.name} ${school.abbreviation}`
      .toLowerCase()
      .includes(schoolSearch.trim().toLowerCase()),
  );

  const setRole = (role: RegistrationRole) => {
    setSelectedRole(role);
    setFieldErrors({});
    setFormError(null);
    onDirtyChange(true);
  };

  const continueRole = () => {
    if (!selectedRole) {
      setFormError("Choose Medical Student or Tutorial Master to continue.");
      return;
    }
    setFormError(null);
    setStep(1);
  };

  const continueAccount = async () => {
    setFormError(null);
    const parsed = accountDetailsSchema.safeParse(account);
    if (!parsed.success) {
      setFormError(showIssues(parsed.error.issues, setFieldErrors));
      return;
    }
    if (!selectedRole) {
      setFormError("Choose a College role before creating your account.");
      setStep(0);
      return;
    }

    setCreatingAccount(true);
    try {
      const result = await createCollegeAccount({
        ...parsed.data,
        role: selectedRole,
        next,
      });
      setValue("student.fullName", parsed.data.fullName);
      setValue("student.email", parsed.data.email);
      setValue("educator.fullName", parsed.data.fullName);
      setValue("educator.email", parsed.data.email);
      if (result.hasSession) {
        setHasAccount(true);
        onDirtyChange(false);
        setStep(2);
      } else {
        setConfirmationSent(true);
        onDirtyChange(false);
      }
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Account creation is unavailable right now. Please try again later.",
      );
    } finally {
      setCreatingAccount(false);
    }
  };

  const studentProfile = (): OnboardingInput => ({
    ...getValues("student"),
    fullName: account.fullName,
    email: account.email,
  });

  const educatorProfile = (): TutorialMasterProfileInput => ({
    ...getValues("educator"),
    fullName: account.fullName || getValues("educator.fullName"),
    email: account.email || getValues("educator.email"),
  });

  const continueStudentSchool = async () => {
    setFormError(null);
    const parsed = studentSchoolStepSchema.safeParse({
      schoolId: student.schoolId,
      academicLevel: student.academicLevel,
    });
    if (!parsed.success) {
      setFormError(showIssues(parsed.error.issues, setFieldErrors, "student"));
      return;
    }
    const profile = onboardingSchema.safeParse(studentProfile());
    if (!profile.success) {
      setFormError(showIssues(profile.error.issues, setFieldErrors, "student"));
      return;
    }
    await saveProgress(
      () => saveStudentRegistrationProgress(account.fullName, profile.data),
      3,
    );
  };

  const continueStudentInterests = async () => {
    setFormError(null);
    const parsed = studentInterestStepSchema.safeParse({ interests: student.interests });
    if (!parsed.success) {
      setFormError(showIssues(parsed.error.issues, setFieldErrors, "student"));
      return;
    }
    const profile = onboardingSchema.safeParse(studentProfile());
    if (!profile.success) {
      setFormError(showIssues(profile.error.issues, setFieldErrors, "student"));
      return;
    }
    await saveProgress(
      () => saveStudentRegistrationProgress(account.fullName, profile.data),
      4,
    );
  };

  const continueEducatorExpertise = async () => {
    setFormError(null);
    const profile = educatorProfile();
    const parsed = educatorExpertiseStepSchema.safeParse(profile);
    if (!parsed.success) {
      setFormError(showIssues(parsed.error.issues, setFieldErrors, "educator"));
      return;
    }
    await saveProgress(
      () => saveEducatorRegistrationProgress(profile, "expertise"),
      3,
    );
  };

  const continueEducatorProfile = async () => {
    setFormError(null);
    const profile = educatorProfile();
    const parsed = educatorProfileStepSchema.safeParse(profile);
    if (!parsed.success) {
      setFormError(showIssues(parsed.error.issues, setFieldErrors, "educator"));
      return;
    }
    const completeProfile = tutorialMasterProfileSchema.safeParse(profile);
    if (!completeProfile.success) {
      setFormError(showIssues(completeProfile.error.issues, setFieldErrors, "educator"));
      return;
    }
    await saveProgress(
      () => saveEducatorRegistrationProgress(completeProfile.data, "profile"),
      4,
    );
  };

  async function saveProgress(save: () => Promise<void>, nextStep: number) {
    setSavingProfile(true);
    setFormError(null);
    try {
      await save();
      onDirtyChange(false);
      setStep(nextStep);
    } catch {
      setFormError("Your details could not be saved. Check your connection and try again.");
    } finally {
      setSavingProfile(false);
    }
  }

  const completeRegistration = async () => {
    if (!selectedRole) {
      setFormError("Choose a College role before continuing.");
      return;
    }

    setSavingProfile(true);
    setFormError(null);
    try {
      if (selectedRole === "student") {
        const parsed = onboardingSchema.safeParse(studentProfile());
        if (!parsed.success) {
          setFormError(showIssues(parsed.error.issues, setFieldErrors, "student"));
          return;
        }
        await saveStudentRegistrationProgress(account.fullName, parsed.data, true);
      } else {
        const parsed = tutorialMasterProfileSchema.safeParse(educatorProfile());
        if (!parsed.success) {
          setFormError(showIssues(parsed.error.issues, setFieldErrors, "educator"));
          return;
        }
        await saveEducatorRegistrationProgress(parsed.data, "complete");
      }
      onDirtyChange(false);
      setDone(true);
    } catch {
      setFormError("Your profile could not be completed. Your details are still here; try again.");
    } finally {
      setSavingProfile(false);
    }
  };

  const completionDestination = selectedRole
    ? safeInternalRedirect(next, dashboardPath(selectedRole))
    : "/community";

  useEffect(() => {
    if (!done) {
      return;
    }
    const timer = window.setTimeout(() => {
      router.replace(completionDestination);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [completionDestination, done, router]);

  function toggleStudentInterest(id: string) {
    const current = getValues("student.interests") ?? [];
    setValue(
      "student.interests",
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
      { shouldDirty: true },
    );
  }

  function toggleEducatorChoice(
    field:
      | "subjects"
      | "academicLevels"
      | "teachingFormats"
      | "targetAudiences",
    id: string,
  ) {
    if (field === "subjects") {
      const current = getValues("educator.subjects") ?? [];
      setValue(
        "educator.subjects",
        current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
        { shouldDirty: true },
      );
    } else if (field === "academicLevels") {
      const current = getValues("educator.academicLevels") ?? [];
      setValue(
        "educator.academicLevels",
        current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
        { shouldDirty: true },
      );
    } else if (field === "teachingFormats") {
      const current = getValues("educator.teachingFormats") ?? [];
      setValue(
        "educator.teachingFormats",
        current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
        { shouldDirty: true },
      );
    } else {
      const current = getValues("educator.targetAudiences") ?? [];
      setValue(
        "educator.targetAudiences",
        current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
        { shouldDirty: true },
      );
    }
  }

  const back = () => {
    setFormError(null);
    setFieldErrors({});
    if (step === 1 && hasAccount) {
      return;
    }
    if (step === 2 && hasAccount) {
      setStep(1);
      return;
    }
    if (step === 2) {
      setStep(1);
      return;
    }
    if (step === 3) {
      setStep(2);
      return;
    }
    if (step === 4) {
      setStep(3);
    }
  };

  const selectRole = (role: RegistrationRole) => {
    if (hasAccount && selectedRole && role !== selectedRole) {
      return;
    }
    setRole(role);
  };

  if (loadingProgress) {
    return (
      <div className="grid min-h-64 place-items-center p-8">
        <p className="text-sm text-muted-foreground">Checking your College account…</p>
      </div>
    );
  }

  if (confirmationSent) {
    return (
      <div className="p-6 sm:p-9">
        <div className="mx-auto max-w-lg text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
            <Check aria-hidden="true" className="size-6" />
          </span>
          <h2 className="mt-5 text-2xl font-semibold">Check your inbox</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            If this email can be registered, you’ll receive a confirmation link. Open it to return to College and continue your profile setup.
          </p>
          <Button className="mt-6" variant="outline" onClick={onSwitchToLogin}>Go to sign in</Button>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="p-6 sm:p-9">
        <div className="mx-auto max-w-lg text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
            <Check aria-hidden="true" className="size-6" />
          </span>
          <h2 className="mt-5 text-2xl font-semibold">You’re all set</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your profile has been saved. Taking you to your College experience…
          </p>
          <Button className="mt-6" onClick={() => router.replace(completionDestination)}>
            Continue to College<ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    );
  }

  const accountStep = step === 1;
  const isStudent = selectedRole === "student";
  const currentLabel = progressLabels[step] ?? "Review";

  return (
    <div className="flex min-h-0 flex-col">
      <div className="border-b px-5 pb-4 pt-6 sm:px-8">
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-primary">
            Step {step + 1} of {progressLabels.length}
          </p>
          <span className="text-xs text-muted-foreground">{currentLabel}</span>
        </div>
        <div
          role="progressbar"
          aria-label="Registration progress"
          aria-valuemin={1}
          aria-valuemax={progressLabels.length}
          aria-valuenow={step + 1}
          className="h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${((step + 1) / progressLabels.length) * 100}%` }}
          />
        </div>
        <div className="mt-2 hidden grid-cols-5 gap-2 sm:grid">
          {progressLabels.map((label, index) => (
            <span
              key={label}
              className={`text-xs ${index <= step ? "font-medium text-primary" : "text-muted-foreground"}`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="max-h-[calc(90dvh-8rem)] overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
        {formError ? (
          <p role="alert" className="mb-5 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            {formError}
          </p>
        ) : null}

        {step === 0 ? (
          <section aria-labelledby="registration-role-title">
            <p className="text-sm font-semibold text-primary">Join College</p>
            <h2 id="registration-role-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              How will you take part?
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Choose a role to shape your learning and teaching experience.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={selectedRole === "student"}
                onClick={() => selectRole("student")}
                className={`rounded-2xl border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  selectedRole === "student" ? "border-primary bg-accent/50" : "bg-background hover:border-primary/40"
                }`}
              >
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <GraduationCap aria-hidden="true" className="size-5" />
                </span>
                <span className="mt-4 block font-semibold">Medical Student</span>
                <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                  Join students across Nigerian medical schools. Discover resources, courses, discussions, and academic communities.
                </span>
              </button>
              <button
                type="button"
                aria-pressed={selectedRole === "tutorial_master"}
                onClick={() => selectRole("tutorial_master")}
                className={`rounded-2xl border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  selectedRole === "tutorial_master" ? "border-primary bg-accent/50" : "bg-background hover:border-primary/40"
                }`}
              >
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Stethoscope aria-hidden="true" className="size-5" />
                </span>
                <span className="mt-4 block font-semibold">Tutorial Master / Educator</span>
                <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                  Share teaching resources, create courses, and connect with medical students across schools and levels.
                </span>
              </button>
            </div>
          </section>
        ) : null}

        {step === 1 ? (
          <section aria-labelledby="registration-account-title">
            <p className="text-sm font-semibold text-primary">
              {selectedRole === "student" ? "Medical Student" : "Tutorial Master"}
            </p>
            <h2 id="registration-account-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {hasAccount ? "Your account" : "Create your account"}
            </h2>
            {hasAccount ? (
              <div className="mt-6 rounded-2xl border bg-muted/30 p-5">
                <p className="font-medium">{account.fullName}</p>
                <p className="mt-1 text-sm text-muted-foreground">{account.email}</p>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Your account is ready. Continue with the profile details for your role.
                </p>
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Use your email to create a secure College account.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="registration-full-name">Full name</Label>
                    <Input
                      id="registration-full-name"
                      autoComplete="name"
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      {...register("fullName")}
                    />
                    {fieldError(fieldErrors, "fullName")}
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="registration-email">Email address</Label>
                    <Input
                      id="registration-email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      {...register("email")}
                    />
                    {fieldError(fieldErrors, "email")}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="registration-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="registration-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        className="pr-11"
                        aria-invalid={Boolean(fieldErrors.password)}
                        {...register("password")}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((current) => !current)}
                        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                      </button>
                    </div>
                    {fieldError(fieldErrors, "password")}
                    <p className="text-xs text-muted-foreground">Use at least 8 characters.</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="registration-confirm-password">Confirm password</Label>
                    <div className="relative">
                      <Input
                        id="registration-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        className="pr-11"
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        {...register("confirmPassword")}
                      />
                      <button
                        type="button"
                        aria-label={showConfirmPassword ? "Hide password confirmation" : "Show password confirmation"}
                        aria-pressed={showConfirmPassword}
                        onClick={() => setShowConfirmPassword((current) => !current)}
                        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {showConfirmPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                      </button>
                    </div>
                    {fieldError(fieldErrors, "confirmPassword")}
                  </div>
                </div>
              </>
            )}
          </section>
        ) : null}

        {step === 2 && isStudent ? (
          <section aria-labelledby="student-school-title">
            <p className="text-sm font-semibold text-primary">Your learning path</p>
            <h2 id="student-school-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Where are you studying?
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Choose your medical school and current academic level.
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="registration-school-search">Medical school</Label>
                <Input
                  id="registration-school-search"
                  value={schoolSearch}
                  onChange={(event) => setSchoolSearch(event.target.value)}
                  placeholder="Search schools by name or abbreviation"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="registration-school-options"
                  aria-autocomplete="list"
                />
                <div id="registration-school-options" role="listbox" aria-label="Medical schools" className="max-h-52 overflow-y-auto rounded-xl border bg-background p-1">
                  {filteredSchools.length ? filteredSchools.map((school) => (
                    <button
                      key={school.id}
                      type="button"
                      role="option"
                      aria-selected={student.schoolId === school.id}
                      onClick={() => {
                        setValue("student.schoolId", school.id, { shouldDirty: true });
                        setSchoolSearch(school.name);
                        setFieldErrors((current) => ({ ...current, "student.schoolId": "" }));
                      }}
                      className={`w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-muted ${
                        student.schoolId === school.id ? "bg-accent font-medium text-accent-foreground" : ""
                      }`}
                    >
                      {school.name} <span className="text-muted-foreground">({school.abbreviation})</span>
                    </button>
                  )) : (
                    <p className="px-3 py-4 text-sm text-muted-foreground">No matching medical schools.</p>
                  )}
                </div>
                {student.schoolId ? (
                  <p className="text-sm text-primary">
                    Selected: {medicalSchools.find((school) => school.id === student.schoolId)?.name}
                  </p>
                ) : null}
                {fieldError(fieldErrors, "student.schoolId")}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="registration-academic-level">Academic level</Label>
                <select
                  id="registration-academic-level"
                  value={student.academicLevel}
                  onChange={(event) => setValue("student.academicLevel", event.target.value, { shouldDirty: true })}
                  aria-invalid={Boolean(fieldErrors["student.academicLevel"])}
                  className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">Choose your current level</option>
                  {academicLevels.map((level) => <option key={level.code} value={level.code}>{level.code} · {level.year}</option>)}
                </select>
                {fieldError(fieldErrors, "student.academicLevel")}
              </div>
            </div>
          </section>
        ) : null}

        {step === 3 && isStudent ? (
          <section aria-labelledby="student-interests-title">
            <p className="text-sm font-semibold text-primary">Personalize your learning</p>
            <h2 id="student-interests-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              What would you like to explore?
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Choose any interests. You can update these later.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {learningInterests.map((interest) => (
                <ChoiceChip
                  key={interest.id}
                  checked={(student.interests ?? []).includes(interest.id)}
                  onClick={() => toggleStudentInterest(interest.id)}
                >
                  {interest.label}
                </ChoiceChip>
              ))}
            </div>
          </section>
        ) : null}

        {step === 2 && selectedRole === "tutorial_master" ? (
          <section aria-labelledby="educator-expertise-title">
            <p className="text-sm font-semibold text-primary">Teaching expertise</p>
            <h2 id="educator-expertise-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              What do you teach?
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Tell students about your background and the learning you offer.
            </p>
            <div className="mt-6 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="educator-occupation">Your current role</Label>
                  <select
                    id="educator-occupation"
                    value={educator.occupation}
                    onChange={(event) => setValue("educator.occupation", event.target.value, { shouldDirty: true })}
                    className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Choose a role</option>
                    {educatorRoles.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </select>
                  {fieldError(fieldErrors, "educator.occupation")}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="educator-experience">Teaching experience <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <Input id="educator-experience" maxLength={80} placeholder="e.g. 3 years" {...register("educator.teachingExperience")} />
                </div>
                {educator.occupation === "other" ? (
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="educator-other-occupation">Your preferred designation</Label>
                    <Input id="educator-other-occupation" maxLength={80} {...register("educator.otherOccupation")} />
                    {fieldError(fieldErrors, "educator.otherOccupation")}
                  </div>
                ) : null}
              </div>
              <fieldset>
                <legend className="text-sm font-medium">Subjects taught <span className="text-destructive">*</span></legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {teachingSubjects.map((subject) => (
                    <ChoiceChip
                      key={subject.id}
                      checked={(educator.subjects ?? []).includes(subject.id)}
                      onClick={() => toggleEducatorChoice("subjects", subject.id)}
                    >
                      {subject.label}
                    </ChoiceChip>
                  ))}
                </div>
                {fieldError(fieldErrors, "educator.subjects")}
                {educator.subjects?.includes("other") ? (
                  <div className="mt-3 space-y-2">
                    <Label htmlFor="educator-other-subjects">Other subjects</Label>
                    <Input id="educator-other-subjects" maxLength={180} {...register("educator.otherSubjects")} />
                    {fieldError(fieldErrors, "educator.otherSubjects")}
                  </div>
                ) : null}
              </fieldset>
              <fieldset>
                <legend className="text-sm font-medium">Academic levels taught <span className="text-destructive">*</span></legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {academicLevels.map((level) => (
                    <ChoiceChip
                      key={level.code}
                      checked={(educator.academicLevels ?? []).includes(level.code)}
                      onClick={() => toggleEducatorChoice("academicLevels", level.code)}
                    >
                      {level.code}
                    </ChoiceChip>
                  ))}
                </div>
                {fieldError(fieldErrors, "educator.academicLevels")}
              </fieldset>
              <fieldset>
                <legend className="text-sm font-medium">Teaching formats <span className="text-destructive">*</span></legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {learningFormats.map((format) => (
                    <ChoiceChip
                      key={format.id}
                      checked={(educator.teachingFormats ?? []).includes(format.id)}
                      onClick={() => toggleEducatorChoice("teachingFormats", format.id)}
                    >
                      {format.label}
                    </ChoiceChip>
                  ))}
                </div>
                {fieldError(fieldErrors, "educator.teachingFormats")}
              </fieldset>
            </div>
          </section>
        ) : null}

        {step === 3 && selectedRole === "tutorial_master" ? (
          <section aria-labelledby="educator-profile-title">
            <p className="text-sm font-semibold text-primary">Your educator profile</p>
            <h2 id="educator-profile-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Introduce your teaching
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              A clear profile helps students understand what they can learn from you.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="educator-title">Professional title <span className="font-normal text-muted-foreground">(optional)</span></Label>
                <Input id="educator-title" maxLength={80} {...register("educator.professionalTitle")} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="educator-headline">Educator headline</Label>
                <Input id="educator-headline" maxLength={100} aria-invalid={Boolean(fieldErrors["educator.headline"])} {...register("educator.headline")} />
                {fieldError(fieldErrors, "educator.headline")}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="educator-biography">Short biography</Label>
                <textarea
                  id="educator-biography"
                  rows={4}
                  maxLength={500}
                  aria-invalid={Boolean(fieldErrors["educator.biography"])}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  {...register("educator.biography")}
                />
                <p className="text-xs text-muted-foreground">{educator.biography?.length ?? 0}/500 characters · at least 40</p>
                {fieldError(fieldErrors, "educator.biography")}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="educator-approach">Teaching approach</Label>
                <textarea
                  id="educator-approach"
                  rows={3}
                  maxLength={400}
                  aria-invalid={Boolean(fieldErrors["educator.teachingApproach"])}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  {...register("educator.teachingApproach")}
                />
                {fieldError(fieldErrors, "educator.teachingApproach")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="educator-languages">Languages used for teaching</Label>
                <Input id="educator-languages" maxLength={100} placeholder="e.g. English, Yoruba" {...register("educator.languages")} />
                {fieldError(fieldErrors, "educator.languages")}
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Students you teach</legend>
                <div className="flex flex-wrap gap-2">
                  {targetAudiences.map((audience) => (
                    <ChoiceChip
                      key={audience.id}
                      checked={(educator.targetAudiences ?? []).includes(audience.id)}
                      onClick={() => toggleEducatorChoice("targetAudiences", audience.id)}
                    >
                      {audience.label}
                    </ChoiceChip>
                  ))}
                </div>
                {fieldError(fieldErrors, "educator.targetAudiences")}
              </fieldset>
              <div className="space-y-3 sm:col-span-2">
                <p className="text-sm font-medium">Teaching links <span className="font-normal text-muted-foreground">(optional)</span></p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([
                    ["youtube", "YouTube"],
                    ["website", "Website"],
                    ["whatsapp", "WhatsApp community"],
                    ["telegram", "Telegram"],
                    ["instagram", "Instagram"],
                    ["otherPlatform", "Other platform"],
                  ] as const).map(([field, label]) => (
                    <div key={field} className="space-y-2">
                      <Label htmlFor={`educator-link-${field}`}>{label}</Label>
                      <Input
                        id={`educator-link-${field}`}
                        type="url"
                        placeholder="https://"
                        aria-invalid={Boolean(fieldErrors[`educator.${field}`])}
                        {...register(`educator.${field}`)}
                      />
                      {fieldError(fieldErrors, `educator.${field}`)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {step === 4 ? (
          <section aria-labelledby="registration-review-title">
            <p className="text-sm font-semibold text-primary">Final check</p>
            <h2 id="registration-review-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Review your details
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Go back to edit any information before we save your profile.
            </p>
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border bg-muted/20 p-5">
                <div className="flex items-center gap-3">
                  {isStudent ? <GraduationCap aria-hidden="true" className="size-5 text-primary" /> : <UserRound aria-hidden="true" className="size-5 text-primary" />}
                  <h3 className="font-semibold">{isStudent ? "Medical Student" : "Tutorial Master / Educator"}</h3>
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div><dt className="text-muted-foreground">Name</dt><dd className="mt-1 font-medium">{account.fullName}</dd></div>
                  <div><dt className="text-muted-foreground">Email</dt><dd className="mt-1 font-medium">{account.email}</dd></div>
                  {isStudent ? (
                    <>
                      <div><dt className="text-muted-foreground">Medical school</dt><dd className="mt-1 font-medium">{medicalSchools.find((school) => school.id === student.schoolId)?.name || "Not selected"}</dd></div>
                      <div><dt className="text-muted-foreground">Academic level</dt><dd className="mt-1 font-medium">{student.academicLevel || "Not selected"}</dd></div>
                      <div className="sm:col-span-2"><dt className="text-muted-foreground">Learning interests</dt><dd className="mt-1 font-medium">{learningInterests.filter((interest) => student.interests?.includes(interest.id)).map((interest) => interest.label).join(", ") || "None selected"}</dd></div>
                    </>
                  ) : (
                    <>
                      <div><dt className="text-muted-foreground">Educator headline</dt><dd className="mt-1 font-medium">{educator.headline || "Not added"}</dd></div>
                      <div><dt className="text-muted-foreground">Role</dt><dd className="mt-1 font-medium">{educatorRoles.find((item) => item.id === educator.occupation)?.label || educator.otherOccupation || "Not selected"}</dd></div>
                      <div><dt className="text-muted-foreground">Subjects</dt><dd className="mt-1 font-medium">{teachingSubjects.filter((item) => educator.subjects?.includes(item.id)).map((item) => item.label).join(", ") || "Not selected"}</dd></div>
                      <div><dt className="text-muted-foreground">Academic levels</dt><dd className="mt-1 font-medium">{educator.academicLevels?.join(", ") || "Not selected"}</dd></div>
                      <div><dt className="text-muted-foreground">Teaching formats</dt><dd className="mt-1 font-medium">{learningFormats.filter((item) => educator.teachingFormats?.includes(item.id)).map((item) => item.label).join(", ") || "Not selected"}</dd></div>
                      <div className="sm:col-span-2"><dt className="text-muted-foreground">Biography</dt><dd className="mt-1 whitespace-pre-wrap font-medium">{educator.biography || "Not added"}</dd></div>
                    </>
                  )}
                </dl>
              </div>
            </div>
          </section>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t bg-background px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          {step > 0 && !(step === 1 && hasAccount) ? (
            <Button type="button" variant="ghost" onClick={back} disabled={creatingAccount || savingProfile}>
              <ArrowLeft aria-hidden="true" />Back
            </Button>
          ) : (
            <p className="text-xs text-muted-foreground">
              {selectedRole ? `Joining as ${selectedRole === "student" ? "a medical student" : "a tutorial master"}` : "Choose a role to begin"}
            </p>
          )}
        </div>
        {step === 0 ? (
          <Button onClick={continueRole} disabled={!selectedRole}>
            Get started<ArrowRight aria-hidden="true" />
          </Button>
        ) : null}
        {accountStep ? (
          hasAccount ? (
            <Button onClick={() => setStep(2)}>Continue setup<ArrowRight aria-hidden="true" /></Button>
          ) : (
            <Button onClick={continueAccount} disabled={creatingAccount}>
              {creatingAccount ? "Creating account…" : "Create account and continue"}
              {!creatingAccount ? <ArrowRight aria-hidden="true" /> : null}
            </Button>
          )
        ) : null}
        {step === 2 ? (
          isStudent ? (
            <Button onClick={continueStudentSchool} disabled={savingProfile}>
              {savingProfile ? "Saving…" : "Continue"}<ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <Button onClick={continueEducatorExpertise} disabled={savingProfile}>
              {savingProfile ? "Saving…" : "Continue"}<ArrowRight aria-hidden="true" />
            </Button>
          )
        ) : null}
        {step === 3 ? (
          isStudent ? (
            <Button onClick={continueStudentInterests} disabled={savingProfile}>
              {savingProfile ? "Saving…" : "Continue"}<ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <Button onClick={continueEducatorProfile} disabled={savingProfile}>
              {savingProfile ? "Saving…" : "Continue"}<ArrowRight aria-hidden="true" />
            </Button>
          )
        ) : null}
        {step === 4 ? (
          <Button onClick={completeRegistration} disabled={savingProfile}>
            {savingProfile ? "Saving profile…" : "Complete registration"}
            {!savingProfile ? <Check aria-hidden="true" /> : null}
          </Button>
        ) : null}
      </div>

      <p className="px-5 pb-4 text-center text-sm text-muted-foreground sm:px-8">
        {hasAccount ? "Not your account?" : "Already have an account?"}{" "}
        <button type="button" onClick={onSwitchToLogin} className="font-semibold text-primary hover:underline">
          Sign in
        </button>
      </p>
    </div>
  );
}
