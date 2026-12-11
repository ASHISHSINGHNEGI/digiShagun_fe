import type { ComponentProps } from "react";

type IconProps = ComponentProps<"svg">;

export function VolunteerActivismIcon({ className = "size-6", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M16 13c2.2 0 4-1.8 4-4 0-1.9-1.5-3.4-3.3-3.4-1 0-1.9.5-2.7 1.3-.8-.8-1.7-1.3-2.7-1.3C9.5 5.6 8 7.1 8 9c0 2.2 1.8 4 4 4l2 2 2-2zm-2-.5-1.4-1.4C11 9.6 10 8.8 10 9c0-.8.6-1.4 1.3-1.4.6 0 1.2.4 1.7 1.1l1 1.3 1-1.3c.5-.7 1.1-1.1 1.7-1.1.7 0 1.3.6 1.3 1.4 0 .2-1 1-2.6 2.5L14 12.5z" />
      <path d="M1 11h4v11H1V11zm2 9h.01M19.5 16H14l-1.8-.7c-.5-.2-.8-.7-.6-1.2.2-.5.7-.8 1.2-.6l2.4.9c.7.2 1.5-.1 1.7-.9.2-.7-.1-1.5-.9-1.7l-4.6-1.6c-.8-.3-1.6-.3-2.4-.1L7 10.7V19l6.7 2c.7.2 1.4.2 2.1 0L22 19c.6-.2 1-.8 1-1.5 0-.8-.7-1.5-1.5-1.5H19.5z" />
    </svg>
  );
}

export function AutoAwesomeIcon({ className = "size-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="m19 9 1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z" />
    </svg>
  );
}

export function FlareIcon({ className = "size-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M11 2h2v5h-2zm6.66 3.93 1.41 1.41-3.54 3.54-1.41-1.41zm-11.32 0L9.88 9.47 8.47 10.88 4.93 7.34zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5 2h5v2h-5zM2 11h5v2H2zm12.12 3.53 3.54 3.54-1.41 1.41-3.54-3.54zm-4.24 0 1.41 1.41-3.54 3.54-1.41-1.41zM11 17h2v5h-2z" />
    </svg>
  );
}

export function QrCodeScannerIcon({ className = "size-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M9.5 6.5v3h-3v-3h3M11 5H5v6h6V5zm-1.5 9.5v3h-3v-3h3M11 13H5v6h6v-6zm6.5-6.5v3h-3v-3h3M19 5h-6v6h6V5zm-6 8h1.5v1.5H13V13zm1.5 1.5H16V16h-1.5v-1.5zM16 13h1.5v1.5H16V13zm-3 3h1.5v1.5H13V16zm1.5 1.5H16V19h-1.5v-1.5zM16 16h1.5v1.5H16V16zm1.5-1.5H19V16h-1.5v-1.5zm0 3H19V19h-1.5v-1.5zM22 7h-2V4h-3V2h5v5zm0 15v-5h-2v3h-3v2h5zM2 22h5v-2H4v-3H2v5zM2 2v5h2V4h3V2H2z" />
    </svg>
  );
}

export function WarningIcon({ className = "size-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
    </svg>
  );
}

export function CloseIcon({ className = "size-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
    </svg>
  );
}

export function VerifiedIcon({ className = "size-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="m23 12-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82 1.89 3.2L12 21.04l3.4 1.46 1.89-3.2 3.61-.82-.34-3.69L23 12zm-12.91 4.72-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z" />
    </svg>
  );
}

export function CheckCircleIcon({ className = "size-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4 8-8z" />
    </svg>
  );
}

export function CheckIcon({ className = "size-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
    </svg>
  );
}

export function AddIcon({ className = "size-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
    </svg>
  );
}

export function MenuIcon({ className = "size-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
    </svg>
  );
}
