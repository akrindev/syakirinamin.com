import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useI18n } from "@/components/I18nProvider";
import ProjectCard from "@/components/ProjectCard";
import { getProjectsFn } from "@/server/notion";

export const Route = createFileRoute("/projects/")({
  loader: () => getProjectsFn(),
  staleTime: 60_000,
  headers: () => ({
    "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
  }),
  head: () => ({
    meta: [{ title: "Projects | Syakirin Amin" }],
  }),
  component: ProjectsIndex,
});

function ProjectsIndex() {
  const projects = Route.useLoaderData();
  const { messages } = useI18n();

  useEffect(() => {
    document.title = messages.meta.projectsTitle;
  }, [messages.meta.projectsTitle]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:py-16">
      <div className="mb-12">
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          {messages.projects.heading}
        </h1>
        <p className="text-lg text-zinc-500 dark:text-zinc-400">{messages.projects.description}</p>
        <div className="mt-4 h-1 w-20 bg-primary"></div>
      </div>

      <div className="space-y-0">
        {projects?.map((project, index) => (
          <ProjectCard
            key={project.id}
            description={project.description}
            image={project.image}
            link={project.link}
            name={project.Name}
            priority={index < 2}
          />
        ))}
      </div>
    </section>
  );
}
