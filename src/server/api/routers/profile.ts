import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";

export const profileRouter = createTRPCRouter({
  getPublic: publicProcedure.query(({ ctx }) => {
    return ctx.db.profile.findFirst({
      select: {
        bio: true,
        location: true,
        website: true,
        githubUsername: true,
        skills: true,
        resumeUrl: true,
      },
    });
  }),
});
