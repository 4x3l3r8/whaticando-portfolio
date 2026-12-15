import { z } from "zod";
import { adminProcedure, createTRPCRouter, publicProcedure } from "@/server/api/trpc";

const workExperienceInput = z.object({
  title: z.string().min(1),
  company: z.string().min(1),
  location: z.string().nullish(),
  description: z.string().min(1),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullish(),
  published: z.boolean().default(false),
});

export const workExperienceRouter = createTRPCRouter({
  getPublished: publicProcedure.query(({ ctx }) =>
    ctx.db.workExperience.findMany({ where: { published: true }, orderBy: { startDate: "desc" } })
  ),

  getAll: adminProcedure.query(({ ctx }) => ctx.db.workExperience.findMany({ orderBy: { startDate: "desc" } })),

  create: adminProcedure.input(workExperienceInput).mutation(({ ctx, input }) =>
    ctx.db.workExperience.create({
      data: { ...input, user: { connect: { id: ctx.session.user.id } } },
    })
  ),

  update: adminProcedure
    .input(z.object({ id: z.string(), data: workExperienceInput.partial() }))
    .mutation(({ ctx, input }) => ctx.db.workExperience.update({ where: { id: input.id }, data: input.data })),

  setPublished: adminProcedure
    .input(z.object({ id: z.string(), published: z.boolean() }))
    .mutation(({ ctx, input }) =>
      ctx.db.workExperience.update({ where: { id: input.id }, data: { published: input.published } })
    ),

  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.db.workExperience.delete({ where: { id: input.id } })),
});