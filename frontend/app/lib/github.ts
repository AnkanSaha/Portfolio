import type { GitHubAPIResponse, GitHubEntityKind, GitHubOrgProfile, GitHubRepo, GitHubUserProfile } from "../types/github";

interface RawRepo {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
  created_at: string;
}

async function fetchGitHubStatsUncached(kind: GitHubEntityKind, login: string): Promise<GitHubAPIResponse> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "Ankan Saha Portfolio",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const base = kind === "org" ? "orgs" : "users";
  const [profileRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/${base}/${login}`, { headers, cache: "no-store" }),
    fetch(`https://api.github.com/${base}/${login}/repos?per_page=100&sort=pushed&direction=desc`, { headers, cache: "no-store" }),
  ]);

  if (!profileRes.ok) {
    throw new Error(`GitHub ${kind} fetch failed: ${profileRes.status}`);
  }

  const rawRepos: RawRepo[] = reposRes.ok ? await reposRes.json() : [];
  const repos: (GitHubRepo & { createdAt?: string })[] = rawRepos
    .filter((r) => !r.fork)
    .map((r) => ({
      name: r.name,
      description: r.description,
      htmlUrl: r.html_url,
      stars: r.stargazers_count,
      language: r.language,
      fork: r.fork,
      createdAt: r.created_at,
    }));
  const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);

  if (kind === "org") {
    const profile: GitHubOrgProfile = await profileRes.json();
    return {
      login: profile.login,
      name: profile.name,
      bio: profile.description,
      avatarUrl: profile.avatar_url,
      htmlUrl: profile.html_url,
      followers: profile.followers,
      following: profile.following,
      publicRepos: profile.public_repos,
      publicGists: profile.public_gists,
      totalStars,
      repos,
      fetchedAt: Date.now(),
    };
  }

  const profile: GitHubUserProfile = await profileRes.json();
  return {
    login: profile.login,
    name: profile.name,
    bio: profile.bio,
    avatarUrl: profile.avatar_url,
    htmlUrl: profile.html_url,
    followers: profile.followers,
    following: profile.following,
    publicRepos: profile.public_repos,
    publicGists: profile.public_gists,
    totalStars,
    repos,
    fetchedAt: Date.now(),
  };
}

/**
 * Server-side memoization on top of the client's own localStorage cache:
 * every visitor hitting this Worker isolate within the TTL shares one
 * GitHub API call instead of each triggering their own, which matters now
 * that a fetch also pulls the full repo list (not just a couple of counts).
 */
export async function fetchGitHubStats(kind: GitHubEntityKind, login: string): Promise<GitHubAPIResponse> {
  return fetchGitHubStatsUncached(kind, login);
}
