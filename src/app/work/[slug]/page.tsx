import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/Logo";
import { credit, projects, site } from "@/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { type: "video.other", title: project.title, description: project.description, url: `/work/${slug}`, images: [project.poster], videos: [new URL(project.video, site.url).href] },
    twitter: { card: "summary_large_image", images: [project.poster] },
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const tall = project.aspect < 1;

  return (
    <main className="wrap flex min-h-dvh flex-col py-6 md:py-8">
      <header className="flex items-center justify-between gap-6">
        <Link href="/work" className="inline-flex items-center gap-2 py-2 font-medium text-text/80 hover:text-text">
          <ArrowLeft size={18} />
          All films
        </Link>
        <Link href="/" className="py-1"><Logo className="h-10" /></Link>
      </header>
      <article className={`my-auto grid gap-8 py-8 ${tall ? "items-center md:grid-cols-[auto_minmax(0,1fr)] md:gap-16" : ""}`}>
        <video
          src={project.video}
          poster={project.poster}
          controls
          playsInline
          preload="metadata"
          className="rounded-card bg-surface"
          style={{ aspectRatio: project.aspect, width: `min(100vw - 2.5rem, ${tall ? 78 : 60}dvh * ${project.aspect})` }}
        />
        <div>
          <h1 className="title">{project.title}</h1>
          <p className="mt-3 text-muted">{credit(project)}</p>
          <p className="lead mt-5 max-w-[56ch]">{project.description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5">
            <Link href="/#contact" className="button button-solid">{site.contactLabel}</Link>
            <Link href={`/work/${next.slug}`} className="group flex items-center gap-3 py-1 text-text/80 hover:text-text">
              <Image src={next.poster} alt="" width={56} height={56} className="size-14 rounded-card object-cover" />
              <span>Next: {next.title}</span>
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
}
