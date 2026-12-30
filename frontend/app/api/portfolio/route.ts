import { NextResponse } from "next/server";
import { fetchGitHubStats } from "../../lib/github";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

async function fetchEdgeStats() {
  const res = await fetch("https://apiedge.nexoral.in/api/stats/public", {
    cache: "no-store",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      origin: "https://edge.nexoral.in",
      referer: "https://edge.nexoral.in/",
    },
  });
  if (!res.ok) {
    throw new Error(`Edge stats error: ${res.status}`);
  }
  return res.json();
}

async function fetchNpmAllTimeDownloads(pkg: string): Promise<number | null> {
  const today = new Date().toISOString().slice(0, 10);
  const res = await fetch(
    `https://api.npmjs.org/downloads/point/2020-01-01:${today}/${encodeURIComponent(pkg)}`,
    { cache: "no-store" }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { downloads?: number };
  return typeof data.downloads === "number" ? data.downloads : null;
}

export async function GET() {
  const [userRes, orgRes, edgeRes, npmRes] = await Promise.allSettled([
    fetchGitHubStats("user", "AnkanSaha"),
    fetchGitHubStats("org", "nexoral"),
    fetchEdgeStats(),
    fetchNpmAllTimeDownloads("axiodb"),
  ]);

  return NextResponse.json(
    {
      github: {
        AnkanSaha: userRes.status === "fulfilled" ? userRes.value : null,
        nexoral: orgRes.status === "fulfilled" ? orgRes.value : null,
      },
      edgeStats: edgeRes.status === "fulfilled" ? edgeRes.value : null,
      npmDownloads: {
        axiodb: npmRes.status === "fulfilled" ? npmRes.value : null,
      },
      fetchedAt: Date.now(),
    },
    { headers: NO_CACHE_HEADERS }
  );
}
