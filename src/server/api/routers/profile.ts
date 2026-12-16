import { z } from "zod";
import { adminProcedure, createTRPCRouter, publicProcedure } from "@/server/api/trpc";

const certificationSchema = z.object({
  title: z.string().min(1),
  issuer: z.string().min(1),
  date: z.string().optional().default(""),
  url: z.string().optional().default(""),
  imageUrl: z.string().optional().default(""),
});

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
        certifications: true,
        user: { select: { name: true } },
      },
    });
  }),

  updateCertifications: adminProcedure
    .input(z.object({ certifications: z.array(certificationSchema) }))
    .mutation(({ ctx, input }) =>
      ctx.db.profile.update({
        where: { userId: ctx.session.user.id },
        data: { certifications: input.certifications },
      })
    ),
});
