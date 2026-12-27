import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import { projects, scene, site } from ".";

/** Stops the build with a readable message when content points at something that isn't there. */
export function validateContent() {
  const problems: string[] = [];
  const slugs = new Set<string>();

  const file = (src: string, where: string) => {
    if (/^https?:\/\//.test(src)) return;
    if (!existsSync(path.join(process.cwd(), "public", src))) problems.push(`${where}: public${src} does not exist`);
  };

  for (const project of projects) {
    const where = `projects.ts, "${project.slug}"`;
    if (!/^[a-z0-9-]+$/.test(project.slug)) problems.push(`${where}: slugs use lowercase letters, numbers and hyphens`);
    if (slugs.has(project.slug)) problems.push(`${where}: this slug is used twice`);
    if (!(project.aspect > 0)) problems.push(`${where}: aspect must be a positive number, for example 9 / 16`);
    slugs.add(project.slug);
    file(project.video, where);
    file(project.loop, where);
    file(project.poster, where);
  }
  if (!projects.length) problems.push("projects.ts: add at least one project");

  const film = (slug: string | undefined, where: string) => {
    if (slug && !slugs.has(slug)) problems.push(`${where}: there is no project with the slug "${slug}"`);
  };
  site.services.items.forEach((item) => film(item.film, `site.ts, services "${item.name}"`));
  film(site.process.film, "site.ts, process.film");
  site.packages.items.forEach(({ name }) => {
    if (!site.contact.services.includes(`${name} package`)) problems.push(`site.ts, contact.services: add "${name} package"`);
  });
  site.cases.items.forEach((item) => {
    film(item.film, "site.ts, cases");
    item.stills.forEach((still) => file(`/media/stills/${still}.webp`, "site.ts, cases"));
  });
  if (scene.featured < 1) problems.push("scene.ts, featured: use at least 1");

  file(site.ogImage, "site.ts, ogImage");
  file(site.compare.before.src, "site.ts, compare.before");
  file(site.compare.after.src, "site.ts, compare.after");
  file(site.logo.src, "site.ts, logo");
  site.menu.forEach((item) => film(item.film, `site.ts, menu "${item.label}"`));
  file(site.hero.portrait.src, "site.ts, hero.portrait");
  file(site.hero.film.video, "site.ts, hero.film");
  file(site.hero.film.poster, "site.ts, hero.film");
  file(site.hero.showreel.video, "site.ts, hero.showreel");
  file(site.hero.showreel.poster, "site.ts, hero.showreel");
  file(site.about.portrait.src, "site.ts, about.portrait");
  site.tools.items.forEach((tool) => tool.logo && file(tool.logo, `site.ts, tools "${tool.name}"`));

  if (problems.length) throw new Error(`Content problems in src/content:\n- ${problems.join("\n- ")}`);
}
