import { projects as list } from "./projects";
import { site } from "./site";
import type { Project } from "./types";

export { site } from "./site";
export { theme } from "./theme";
export { scene } from "./scene";
export type * from "./types";
export { plain, words } from "./text";

export type ProjectWithMedia = Required<Omit<Project, "year">> & Pick<Project, "year">;

export const projects: ProjectWithMedia[] = list.map((project) => ({
  video: `/media/projects/${project.slug}.mp4`,
  loop: `/media/projects/${project.slug}-loop.mp4`,
  poster: `/media/projects/${project.slug}.webp`,
  onHome: true,
  ...project,
}));

/** The films that may show on the home page. */
export const homeProjects = projects.filter((project) => project.onHome);

/** Client and, once it is known, the year. */
export const credit = ({ client, year }: Project) => (year ? `${client}, ${year}` : client);

/** Every way to write or follow, for the menu and the footer. */
export const links = [
  ...(site.contact.whatsapp ? [{ label: "WhatsApp", href: `https://wa.me/${site.contact.whatsapp}` }] : []),
  { label: "Email", href: `mailto:${site.contact.email}` },
  ...site.contact.socials,
];

export const categories = [...new Set(projects.map((project) => project.category))];
