"use client";

import type { ComponentProps } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLandingAuth } from "@/features/registration/components/landing-auth-provider";
import type { RegistrationRole } from "@/features/registration/schemas/registration-schema";
import { cn } from "@/lib/utils";

type JoinCtaProps = {
  className?: string;
  compactAtMobile?: boolean;
  onClick?: () => void;
  role?: RegistrationRole;
  size?: ComponentProps<typeof Button>["size"];
  variant?: ComponentProps<typeof Button>["variant"];
};

export function JoinCta({
  className,
  compactAtMobile = false,
  onClick,
  role,
  size = "lg",
  variant = "default",
}: JoinCtaProps) {
  const { openSignUp } = useLandingAuth();

  return (
    <Button
      size={size}
      variant={variant}
      className={cn("gap-2 rounded-lg", className)}
      onClick={() => {
        onClick?.();
        openSignUp(role);
      }}
    >
      <>
        {compactAtMobile ? (
          <>
            <span className="sm:hidden">Join</span>
            <span className="hidden sm:inline">Join College</span>
          </>
        ) : (
          "Join College"
        )}
        <ArrowRight aria-hidden="true" className="size-4" />
      </>
    </Button>
  );
}
