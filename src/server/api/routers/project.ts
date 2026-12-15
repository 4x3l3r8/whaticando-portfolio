import { z } from "zod";
import { adminProcedure, createTRPCRouter, publicProcedure } from "@/server/api/trpc";

const projectInput = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  imageUrl: z.string().nullish(),
  projectUrl: z.string().nullish(),
  githubUrl: z.string().nullish(),
  technologies: z.array(z.string()).default([]),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullish(),
  published: z.boolean().default(false),
});

export const projectRouter = createTRPCRouter({
  getPublished: publicProcedure.query(({ ctx }) =>
    ctx.db.project.findMany({ where: { published: true }, orderBy: { startDate: "desc" } })
  ),

  getAll: adminProcedure.query(({ ctx }) => ctx.db.project.findMany({ orderBy: { startDate: "desc" } })),

  create: adminProcedure.input(projectInput).mutation(({ ctx, input }) =>
    ctx.db.project.create({
      data: { ...input, user: { connect: { id: ctx.session.user.id } } },
    })
  ),

  update: adminProcedure
    .input(z.object({ id: z.string(), data: projectInput.partial() }))
    .mutation(({ ctx, input }) => ctx.db.project.update({ where: { id: input.id }, data: input.data })),

  setPublished: adminProcedure
    .input(z.object({ id: z.string(), published: z.boolean() }))
    .mutation(({ ctx, input }) =>
      ctx.db.project.update({ where: { id: input.id }, data: { published: input.published } })
    ),

  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.db.project.delete({ where: { id: input.id } })),
});
