import { Fragment } from "react";

// Renders a content string from lib/data.ts, turning markdown-style
// [label](https://…) segments into external links. Everything else is plain text.
const LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

export function RichText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    const start = m.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));
    parts.push(
      <a
        key={start}
        href={m[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-fg underline decoration-accent/50 underline-offset-4 transition-colors hover:decoration-accent"
      >
        {m[1]}
      </a>,
    );
    last = start + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}
