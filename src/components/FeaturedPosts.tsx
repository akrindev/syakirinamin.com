import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { useRef } from "react";
import { useI18n } from "@/components/I18nProvider";
import { gsap, useGSAP } from "@/lib/gsap";
import { getDateLocale } from "@/lib/i18n";
import type { Posts } from "@/lib/types";

export default function FeaturedPosts({ posts }: { posts: Posts[] }) {
  const container = useRef<HTMLDivElement>(null);
  const { locale, messages } = useI18n();

  useGSAP(
    () => {
      gsap.from(".post-card", {
        opacity: 0,
        y: 30,
        stagger: 0.1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom-=100px",
        },
      });
    },
    { scope: container },
  );

  return (
    <div ref={container} className="py-12 px-4">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
          {messages.blog.latestPosts}
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400">{messages.blog.latestDescription}</p>
        <div className="mt-4 w-12 h-1 bg-primary"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {posts.map((post, index) => (
          <Link
            to="/blog/$slug"
            params={{ slug: post.slug }}
            key={post.id}
            className="post-card group block"
          >
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-900 mb-4">
              <img
                src={
                  !post.thumbnail || post.thumbnail.length === 0
                    ? "/no_image.jpg"
                    : post.thumbnail[0]?.url
                }
                alt={post.title}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                decoding="async"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith("/no_image.jpg")) {
                    e.currentTarget.src = "/no_image.jpg";
                  }
                }}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm text-zinc-900 dark:text-zinc-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg shadow-sm border border-zinc-200/50 dark:border-zinc-800/50"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-primary uppercase tracking-widest">
                {post.date
                  ? format(new Date(post.date), messages.common.dateFormat, {
                      locale: getDateLocale(locale),
                    })
                  : messages.common.noDate}
              </div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-primary transition-colors leading-tight">
                {post.title}
              </h2>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
