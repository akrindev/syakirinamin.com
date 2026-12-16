import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { setResponseHeaders } from "@tanstack/react-start/server";
import type { NotionBlock, Posts, Project } from "@/lib/types";

export const getPostsFn = createServerFn({ method: "GET" }).handler(async (): Promise<Posts[]> => {
  const { getPosts } = await import("@/lib/notion.server");
  const allPosts = await getPosts();
  const featuredPosts = allPosts.filter((p) => p.published);

  setResponseHeaders(
    new Headers({
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300",
    }),
  );

  return featuredPosts;
});

export const getPostBySlugFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<{ blocks: NotionBlock[]; property: Posts }> => {
    const { getPageBlocks, getPosts } = await import("@/lib/notion.server");

    const posts = await getPosts();
    const postPublished = posts.filter((p) => p.published).find((p) => p.slug === slug);

    if (!postPublished) {
      throw notFound();
    }

    const blocks = await getPageBlocks(postPublished.id);

    setResponseHeaders(
      new Headers({
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      }),
    );

    return {
      blocks,
      property: postPublished,
    };
  });

export const getProjectsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<Project[]> => {
    const { getProjects } = await import("@/lib/notion.server");
    const projects = await getProjects();

    setResponseHeaders(
      new Headers({
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      }),
    );

    return projects;
  },
);
