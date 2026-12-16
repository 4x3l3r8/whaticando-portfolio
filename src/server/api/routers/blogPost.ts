import { z } from "zod";
import { adminProcedure, createTRPCRouter, publicProcedure } from "@/server/api/trpc";

const blogPostInput = z.object({
  title: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers, and hyphens"),
  content: z.string().min(1),
  published: z.boolean().default(false),
});

export const blogPostRouter = createTRPCRouter({
  getPublished: publicProcedure.query(({ ctx }) =>
    ctx.db.blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, slug: true, createdAt: true },
    })
  ),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(({ ctx, input }) =>
      ctx.db.blogPost.findFirst({ where: { slug: input.slug, published: true } })
    ),

  incrementViews: publicProcedure
    .input(z.object({ slug: z.string() }))
    .mutation(({ ctx, input }) =>
      ctx.db.blogPost.updateMany({
        where: { slug: input.slug, published: true },
        data: { views: { increment: 1 } },
      })
    ),

  getAll: adminProcedure.query(({ ctx }) => ctx.db.blogPost.findMany({ orderBy: { createdAt: "desc" } })),

  create: adminProcedure.input(blogPostInput).mutation(({ ctx, input }) =>
    ctx.db.blogPost.create({
      data: { ...input, user: { connect: { id: ctx.session.user.id } } },
    })
  ),

  update: adminProcedure
    .input(z.object({ id: z.string(), data: blogPostInput.partial() }))
    .mutation(({ ctx, input }) => ctx.db.blogPost.update({ where: { id: input.id }, data: input.data })),

  setPublished: adminProcedure
    .input(z.object({ id: z.string(), published: z.boolean() }))
    .mutation(({ ctx, input }) =>
      ctx.db.blogPost.update({ where: { id: input.id }, data: { published: input.published } })
    ),

  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.db.blogPost.delete({ where: { id: input.id } })),
});
