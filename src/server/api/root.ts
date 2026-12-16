import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";
import { accountRouter } from "./routers/account";
import { blogPostRouter } from "./routers/blogPost";
import { contactRouter } from "./routers/contact";
import { dashboardRouter } from "./routers/dashboard";
import { githubRouter } from "./routers/github";
import { profileRouter } from "./routers/profile";
import { projectRouter } from "./routers/project";
import { workExperienceRouter } from "./routers/workExperience";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  account: accountRouter,
  blogPost: blogPostRouter,
  contact: contactRouter,
  dashboard: dashboardRouter,
  github: githubRouter,
  project: projectRouter,
  workExperience: workExperienceRouter,
  profile: profileRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 */
export const createCaller = createCallerFactory(appRouter);
