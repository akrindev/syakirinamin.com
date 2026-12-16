import type { ReactNode } from "react";
import Footer from "./Footer";
import Navbar from "./Navbar";
import ParticlesBackground from "./ParticlesBackground";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <ParticlesBackground />
      <Navbar />
      <main className="w-full max-w-5xl mx-auto relative z-10">{children}</main>
      <Footer />
    </div>
  );
}
