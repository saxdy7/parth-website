import { projects as list } from "./projects";
import type { Project } from "./types";

export { site } from "./site";
export { theme } from "./theme";
export { scene } from "./scene";
export type * from "./types";
export { plain, words } from "./text";

export type ProjectWithMedia = Required<Project>;

export const projects: ProjectWithMedia[] = list.map((project) => ({
  video: `/media/projects/${project.slug}.mp4`,
  loop: `/media/projects/${project.slug}-loop.mp4`,
  poster: `/media/projects/${project.slug}.webp`,
  ...project,
}));

export const categories = [...new Set(projects.map((project) => project.category))];
