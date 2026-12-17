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

async function fetchAllRepos(url: string, headers: Record<string, string>): Promise<GitHubRepo[]> {
  const all: GitHubRepo[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`${url}&page=${page}`, { headers });
    if (!res.ok) {
      if (res.status === 401) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "GitHub rejected the stored token (401). Sign out and sign back in with GitHub to refresh it.",
        });
      }
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `GitHub API error: ${res.status}` });
    }
    const batch = (await res.json()) as GitHubRepo[];
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

export const githubRouter = createTRPCRouter({
  sync: adminProcedure.mutation(async ({ ctx }) => {
    const account = await ctx.db.account.findFirst({
      where: { userId: ctx.session.user.id, provider: "github" },
      select: { access_token: true },
    });
    const profile = await ctx.db.profile.findFirst({
      select: { githubUsername: true, githubToken: true },
    });

    const token = account?.access_token ?? profile?.githubToken ?? null;

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "whaticando-portfolio",
    };
    let listUrl: string;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      listUrl =
        "https://api.github.com/user/repos?per_page=100&sort=updated&affiliation=owner&visibility=all";
    } else if (profile?.githubUsername) {
      listUrl = `https://api.github.com/users/${profile.githubUsername}/repos?per_page=100&sort=updated`;
    } else {
      throw new TRPCError({ code: "BAD_REQUEST", message: "No GitHub token or username available to sync." });
    }

    const repos = await fetchAllRepos(listUrl, headers);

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
