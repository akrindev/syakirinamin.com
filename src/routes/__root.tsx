/// <reference types="vite/client" />
import ProgressBar from "@badrap/bar-of-progress";
import {
  HeadContent,
  Link,
  Scripts,
  createRootRoute,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { Analytics } from "@vercel/analytics/react";
import { useEffect, useRef } from "react";
import { I18nProvider } from "@/components/I18nProvider";
import Layout from "@/components/Layout";
import { ThemeProvider, themeInitScript } from "@/components/ThemeProvider";
import appCss from "@/styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Syakirin Amin | Software Engineer" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "shortcut icon", href: "/avatar.png", type: "image/png" },
    ],
    scripts: [{ children: themeInitScript }],
  }),
  notFoundComponent: NotFound,
  errorComponent: RootError,
  shellComponent: RootDocument,
});

function RouteProgressBar() {
  const router = useRouter();
  const progressRef = useRef<ProgressBar | null>(null);

  useEffect(() => {
    if (!progressRef.current) {
      progressRef.current = new ProgressBar({
        size: 2,
        color: "#ef4444",
        className: "bar-of-progress",
        delay: 200,
      });
    }

    const unsubLoad = router.subscribe("onBeforeLoad", ({ pathChanged }) => {
      if (pathChanged) {
        progressRef.current?.start();
      }
    });
    const unsubResolved = router.subscribe("onResolved", () => {
      progressRef.current?.finish();
    });

    return () => {
      unsubLoad();
      unsubResolved();
      progressRef.current?.finish();
    };
  }, [router]);

  return null;
}

function NotFound() {
  return (
    <div className="py-24 px-4 max-w-2xl mx-auto text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-primary mb-3">404</p>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mb-4">
        Page <span className="text-primary font-handwritten">not found</span>
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400 mb-8">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all hover:scale-105 active:scale-95 shadow-sm"
      >
        Back Home
      </Link>
    </div>
  );
}

function RootError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();

  return (
    <div className="py-24 px-4 max-w-2xl mx-auto text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-primary mb-3">Error</p>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mb-4">
        Something went <span className="text-primary font-handwritten">wrong</span>
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400 mb-8 text-sm">
        {error instanceof Error ? error.message : "An unexpected error occurred."}
      </p>
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            reset();
            void router.invalidate();
          }}
          className="px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all hover:scale-105 active:scale-95 shadow-sm"
        >
          Try Again
        </button>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-sm font-semibold hover:border-primary/50 hover:text-primary transition-all"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <RouteProgressBar />
            <div className="font-inter min-h-screen">
              <Layout>{children}</Layout>
            </div>
            <Analytics />
            {import.meta.env.DEV ? <TanStackRouterDevtools position="bottom-right" /> : null}
          </I18nProvider>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
