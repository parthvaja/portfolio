import { social } from "@/content/site";

export function Footer() {
  return (
    <footer className="py-12 px-6">
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-full bg-[#1a1a1d] px-6 py-3 text-sm text-white/80">
          <a
            href={social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2 transition-colors hover:text-white"
          >
            LinkedIn.
          </a>
          <a
            href={social.github}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2 transition-colors hover:text-white"
          >
            Github.
          </a>
          <a
            href={`mailto:${social.email}`}
            className="px-2 transition-colors hover:text-white"
          >
            Email.
          </a>
        </div>
      </div>
    </footer>
  );
}
