import { site } from "@/content";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line bg-bg">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-7 text-sm text-muted">
        <p>{site.name}. {site.role}.</p>
        <a href="#hero" className="py-2 hover:text-text">Back to top</a>
      </div>
    </footer>
  );
}
