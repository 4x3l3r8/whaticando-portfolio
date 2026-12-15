import { createTRPCRouter, publicProcedure, adminProcedure } from "@/server/api/trpc";
import type { JSONResponse } from "@/types";
import { env } from "@/env";
import { z } from "zod";

export const contactRouter = createTRPCRouter({
  createContectFormSubmission: publicProcedure
    .input(
      z.object({
        name: z.string(),
        email: z.string(),
        message: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const emailResponse = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: env.WEB3FORMS_ACCESS_KEY,
            name: input.name,
            email: input.email,
            message: input.message,
            subject: "New Contact Form Submission",
          }),
        });

        // help me tell typescript that this is an EmailApiResponse type
        const { data, errors }: JSONResponse<typeof input> = (await emailResponse.json()) as JSONResponse<typeof input>;

        //   const result = await emailResponse.json();
        if (emailResponse.ok) {
          const submission = await ctx.db.contactFormSubmission.create({
            data: {
              name: input.name,
              email: input.email,
              message: input.message,
            },
          });
          return submission;
        } else {
          return null;
        }
      } catch (error) {
        console.error(error);
        return null;
      }
    }),

  getAll: adminProcedure.query(({ ctx }) =>
    ctx.db.contactFormSubmission.findMany({ orderBy: { createdAt: "desc" } })
  ),

  setRead: adminProcedure
    .input(z.object({ id: z.string(), read: z.boolean() }))
    .mutation(({ ctx, input }) =>
      ctx.db.contactFormSubmission.update({ where: { id: input.id }, data: { read: input.read } })
    ),

  archive: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      ctx.db.contactFormSubmission.update({ where: { id: input.id }, data: { archivedAt: new Date() } })
    ),

  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.db.contactFormSubmission.delete({ where: { id: input.id } })),
});
