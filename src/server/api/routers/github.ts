import { TRPCError } from "@trpc/server";
import { adminProcedure, createTRPCRouter } from "@/server/api/trpc";

type GitHubRepo = {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  topics?: string[];
  language: string | null;
  created_at: string;
  fork: boolean;
  archived: boolean;
};

export const githubRouter = createTRPCRouter({
  sync: adminProcedure.mutation(async ({ ctx }) => {
    const profile = await ctx.db.profile.findFirst({
      select: { githubUsername: true, githubToken: true },
    });

    if (!profile?.githubUsername) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "No GitHub username set on profile." });
    }

    const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
    if (profile.githubToken) {
      headers.Authorization = `Bearer ${profile.githubToken}`;
    }

    const res = await fetch(
      `https://api.github.com/users/${profile.githubUsername}/repos?per_page=100&sort=updated`,
      { headers }
    );

    if (!res.ok) {
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `GitHub API error: ${res.status}` });
    }

    const repos = (await res.json()) as GitHubRepo[];

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const repo of repos) {
      if (repo.fork || repo.archived) {
        skipped++;
        continue;
      }

      const technologies = repo.topics?.length ? repo.topics : repo.language ? [repo.language] : [];

      const existing = await ctx.db.project.findFirst({ where: { githubUrl: repo.html_url } });

      if (existing) {
        await ctx.db.project.update({
          where: { id: existing.id },
          data: {
            description: repo.description ?? existing.description,
            projectUrl: repo.homepage ?? existing.projectUrl,
            technologies,
          },
        });
        updated++;
      } else {
        await ctx.db.project.create({
          data: {
            title: repo.name,
            description: repo.description ?? repo.name,
            githubUrl: repo.html_url,
            projectUrl: repo.homepage ?? null,
            technologies,
            startDate: new Date(repo.created_at),
            published: false,
            user: { connect: { id: ctx.session.user.id } },
          },
        });
        created++;
      }
    }

    return { created, updated, skipped };
  }),
});
