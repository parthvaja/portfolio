import { profile } from "@/content/site";

export function Footer() {
  return (
    <footer className="border-t border-border py-8 px-6">
      <p className="text-center font-mono text-xs text-text-faint">
        {profile.name} · {new Date().getFullYear()} · built with Next.js,
        d3-force, and the Vercel AI SDK
      </p>
    </footer>
  );
}
