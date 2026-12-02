import { Post, ProviderContext } from "../types";

const CINEMETA = "https://v3-cinemeta.strem.io";

type CinemetaMeta = {
  id?: string;
  name?: string;
  poster?: string;
  background?: string;
  imdbRating?: string;
  releaseInfo?: string;
  type?: string;
};

function makePost(item: CinemetaMeta, type: "movie" | "series"): Post | null {
  const id = String(item?.id || "").trim();
  const title = String(item?.name || "").trim();
  if (!id || !/^tt\d+$/.test(id) || !title) return null;
  const rating = item.imdbRating ? `${item.imdbRating}★` : undefined;
  return {
    title: item.releaseInfo ? `${title} (${item.releaseInfo})` : title,
    link: `streambert://${type}/${id}`,
    image: item.poster || item.background || "",
    tag: rating,
    provider: "streambert",
  };
}

async function fetchCatalog(
  type: "movie" | "series",
  page: number,
  search: string,
  providerContext: ProviderContext,
  signal?: AbortSignal,
): Promise<Post[]> {
  const skip = Math.max(0, page - 1) * 20;
  const searchPath = search.trim()
    ? `/catalog/${type}/top/search=${encodeURIComponent(search.trim())}.json?skip=${skip}`
    : `/catalog/${type}/top.json?skip=${skip}`;
  const response = await providerContext.axios.get(`${CINEMETA}${searchPath}`, {
    signal,
    timeout: 12000,
    headers: { Accept: "application/json", "User-Agent": "Reva-Streambert-Provider/1.0" },
  });
  const metas = response.data?.metas || [];
  return metas
    .map((item: CinemetaMeta) => makePost(item, type))
    .filter((item: Post | null): item is Post => Boolean(item));
}

export async function getPosts({
  filter,
  page = 1,
  providerContext,
  signal,
}: {
  filter: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const type = filter === "series" ? "series" : "movie";
  try {
    return await fetchCatalog(type, page, "", providerContext, signal);
  } catch (error) {
    console.warn("Streambert catalog failed:", error);
    return [];
  }
}

export async function getSearchPosts({
  searchQuery,
  page = 1,
  providerContext,
  signal,
}: {
  searchQuery: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const [movies, series] = await Promise.all([
    fetchCatalog("movie", page, searchQuery, providerContext, signal).catch(() => []),
    fetchCatalog("series", page, searchQuery, providerContext, signal).catch(() => []),
  ]);
  const seen = new Set<string>();
  return [...movies, ...series].filter((post) => {
    if (seen.has(post.link)) return false;
    seen.add(post.link);
    return true;
  });
}
