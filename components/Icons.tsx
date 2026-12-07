import type { SVGProps } from "react";

export type IconName =
  | "plus"
  | "search"
  | "menu"
  | "close"
  | "arrow"
  | "chevron-left"
  | "chevron-right"
  | "heart"
  | "heart-pulse"
  | "stethoscope"
  | "shield"
  | "phone"
  | "mail"
  | "pin"
  | "clock"
  | "calendar"
  | "check"
  | "check-circle"
  | "star"
  | "user"
  | "users"
  | "baby"
  | "venus"
  | "brain"
  | "cpu"
  | "bed"
  | "activity"
  | "refresh"
  | "download"
  | "logout"
  | "grid"
  | "eye";

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
}

export function Icon({ name, className = "icon", ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {renderPaths(name)}
    </svg>
  );
}

function renderPaths(name: IconName) {
  switch (name) {
    case "plus":
      return <path d="M12 5v14M5 12h14" />;
    case "search":
      return (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.4-3.4" />
        </>
      );
    case "menu":
      return <path d="M4 6h16M4 12h16M4 18h16" />;
    case "close":
      return <path d="M6 6l12 12M18 6 6 18" />;
    case "arrow":
      return <path d="M5 12h14M13 6l6 6-6 6" />;
    case "chevron-left":
      return <path d="m15 18-6-6 6-6" />;
    case "chevron-right":
      return <path d="m9 18 6-6-6-6" />;
    case "heart":
      return (
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8Z" />
      );
    case "heart-pulse":
      return (
        <>
          <path d="M19 14c1.5-1.5 3-3.3 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.2 1.5 4 3 5.5l7 7Z" />
          <path d="M3.2 12h4.3l1.8-3 2.5 6 2-3h6.4" />
        </>
      );
    case "stethoscope":
      return (
        <>
          <path d="M6 3v6a4 4 0 0 0 8 0V3" />
          <path d="M4 3h3M13 3h3" />
          <path d="M10 17v1a3 3 0 0 0 6 0v-3" />
          <circle cx="18" cy="12" r="2.4" />
        </>
      );
    case "shield":
      return (
        <>
          <path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      );
    case "phone":
      return (
        <path d="M6.6 3h3l1.5 5-2 1.5a13 13 0 0 0 5.4 5.4L16 13l5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.2 2 2 0 0 1 6.6 3Z" />
      );
    case "mail":
      return (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </>
      );
    case "pin":
      return (
        <>
          <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      );
    case "clock":
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      );
    case "calendar":
      return (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </>
      );
    case "check":
      return <path d="m5 12 4 4L19 6" />;
    case "check-circle":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8.5 12.3l2.4 2.4 4.6-5" />
        </>
      );
    case "star":
      return (
        <path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.7 6.8 19.1l1-5.8L3.5 9.2l5.9-.9L12 3Z" />
      );
    case "user":
      return (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </>
      );
    case "users":
      return (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      );
    case "baby":
      return (
        <>
          <circle cx="12" cy="8" r="5" />
          <path d="M9.3 7h.01M14.7 7h.01M9.5 10c.7.8 1.5 1.2 2.5 1.2s1.8-.4 2.5-1.2" />
          <path d="M6 21a6 6 0 0 1 12 0" />
        </>
      );
    case "venus":
      return (
        <>
          <circle cx="12" cy="9" r="5" />
          <path d="M12 14v7M9 18h6" />
        </>
      );
    case "brain":
      return (
        <>
          <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
          <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
        </>
      );
    case "cpu":
      return (
        <>
          <rect x="5" y="5" width="14" height="14" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
        </>
      );
    case "bed":
      return (
        <>
          <path d="M2 4v16" />
          <path d="M2 8h18a2 2 0 0 1 2 2v10" />
          <path d="M2 17h20" />
          <path d="M6 8v9" />
        </>
      );
    case "activity":
      return <path d="M3 12h4l2-7 4 14 2-7h6" />;
    case "refresh":
      return (
        <>
          <path d="M20 12a8 8 0 1 1-2.34-5.66" />
          <path d="M20 4v5h-5" />
        </>
      );
    case "download":
      return (
        <>
          <path d="M12 4v10m0 0l-4-4m4 4l4-4" />
          <path d="M5 19h14" />
        </>
      );
    case "logout":
      return (
        <>
          <path d="M10 5H6a1.5 1.5 0 0 0-1.5 1.5v11A1.5 1.5 0 0 0 6 19h4" />
          <path d="M15 8l4 4-4 4M19 12H9" />
        </>
      );
    case "grid":
      return (
        <>
          <rect x="4" y="4" width="7" height="7" rx="1.5" />
          <rect x="13" y="4" width="7" height="7" rx="1.5" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" />
          <rect x="13" y="13" width="7" height="7" rx="1.5" />
        </>
      );
    case "eye":
      return (
        <>
          <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
          <circle cx="12" cy="12" r="2.5" />
        </>
      );
  }
}
