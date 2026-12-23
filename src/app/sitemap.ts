import type { MetadataRoute } from "next";
import { projects, site } from "@/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, { url: `${site.url}/work` }, ...projects.map((project) => ({ url: `${site.url}/work/${project.slug}` }))];
}
