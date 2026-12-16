import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useI18n } from "@/components/I18nProvider";
import Intro from "@/components/Intro";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: "Syakirin Amin | Software Engineer" }],
  }),
  component: Home,
});

function Home() {
  const { messages } = useI18n();

  useEffect(() => {
    document.title = messages.meta.homeTitle;
  }, [messages.meta.homeTitle]);

  return <Intro />;
}
