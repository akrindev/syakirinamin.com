import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import FeaturedPosts from "@/components/FeaturedPosts";
import { useI18n } from "@/components/I18nProvider";
import { getPostsFn } from "@/server/notion";

export const Route = createFileRoute("/blog/")({
  loader: () => getPostsFn(),
  staleTime: 30_000,
  headers: () => ({
    "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300",
  }),
  head: () => ({
    meta: [{ title: "Blog | Syakirin Amin" }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const posts = Route.useLoaderData();
  const { messages } = useI18n();

  useEffect(() => {
    document.title = messages.meta.blogTitle;
  }, [messages.meta.blogTitle]);

  return (
    <div className="mb-20 divide-y-2 divide-gray-100">
      {posts && <FeaturedPosts posts={posts} />}
    </div>
  );
}
