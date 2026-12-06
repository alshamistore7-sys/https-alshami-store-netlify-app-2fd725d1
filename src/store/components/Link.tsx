import { Link as RouterLink } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function Link({
  to,
  children,
  className,
  onClick,
  ...props
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  "aria-label"?: string;
}) {
  return (
    <RouterLink
      to={to}
      {...(className ? { className } : {})}
      {...(onClick ? { onClick } : {})}
      {...props}
    >
      {children}
    </RouterLink>
  );
}
