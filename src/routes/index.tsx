import { createFileRoute } from "@tanstack/react-router";
import Intro from "@/components/Intro";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: "Syakirin Amin | Software Engineer" }],
  }),
  component: Home,
});

function Home() {
  return <Intro />;
}
