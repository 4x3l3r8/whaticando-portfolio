import { adminProcedure, createTRPCRouter } from "@/server/api/trpc";

export const dashboardRouter = createTRPCRouter({
  stats: adminProcedure.query(async ({ ctx }) => {
    const [
      projectsPublished,
      projectsDraft,
      experiencesPublished,
      experiencesDraft,
      postsPublished,
      postsDraft,
      unreadMessages,
      totalMessages,
      viewsAgg,
    ] = await Promise.all([
      ctx.db.project.count({ where: { published: true } }),
      ctx.db.project.count({ where: { published: false } }),
      ctx.db.workExperience.count({ where: { published: true } }),
      ctx.db.workExperience.count({ where: { published: false } }),
      ctx.db.blogPost.count({ where: { published: true } }),
      ctx.db.blogPost.count({ where: { published: false } }),
      ctx.db.contactFormSubmission.count({ where: { read: false, archivedAt: null } }),
      ctx.db.contactFormSubmission.count(),
      ctx.db.blogPost.aggregate({ _sum: { views: true } }),
    ]);

    return {
      projects: { published: projectsPublished, draft: projectsDraft },
      experiences: { published: experiencesPublished, draft: experiencesDraft },
      posts: { published: postsPublished, draft: postsDraft, views: viewsAgg._sum.views ?? 0 },
      messages: { unread: unreadMessages, total: totalMessages },
    };
  }),
});
