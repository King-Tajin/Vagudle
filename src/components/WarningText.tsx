import type { CSSProperties } from "react";

type WarningTextProps = {
  text: string;
  className?: string;
  style?: CSSProperties;
};

export function WarningText({ text, className, style }: WarningTextProps) {
  const message = text.replace(/^⚠\s*|\s*⚠$/g, "");

  return (
    <p
      className={`flex items-start justify-center gap-[1ch] text-center ${className ?? ""}`}
      style={style}
    >
      <span aria-hidden="true">⚠</span>
      <span className="min-w-0">{message}</span>
      <span aria-hidden="true">⚠</span>
    </p>
  );
}
