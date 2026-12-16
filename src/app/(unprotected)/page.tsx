import type { Metadata } from "next";

import { api } from "@/trpc/server";
import { ContactSection, Hero, Projects, StackSection, ToolsMarquee, WorkExperience } from "../_components/landingPage";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await api.profile.getPublic();
  const name = profile?.user?.name ?? "Portfolio";
  const description = profile?.bio ?? "Developer portfolio.";
  return {
    title: name,
    description,
    openGraph: { title: name, description },
  };
}

export default async function Home() {
  const [projects, experiences, profile] = await Promise.all([
    api.project.getPublished(),
    api.workExperience.getPublished(),
    api.profile.getPublic(),
  ]);

  const startDates = experiences.map((e) => new Date(e.startDate).getTime());
  const careerStart = startDates.length ? Math.min(...startDates) : new Date("2020-11-01").getTime();
  const yearsOfExperience = ((Date.now() - careerStart) / (1000 * 60 * 60 * 24 * 365)).toFixed(1);

  return (
    <>
      <Hero yearsOfExperience={yearsOfExperience} githubUsername={profile?.githubUsername} />
      <ToolsMarquee />
      <StackSection />
      <WorkExperience experiences={experiences} />
      <Projects projects={projects} />
      <ContactSection />
    </>
  );
}
