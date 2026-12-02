import { EpisodeLink, ProviderContext } from "../types";

const CINEMETA = "https://v3-cinemeta.strem.io";

export async function getEpisodes({
  url,
  providerContext,
}: {
  url: string;
  providerContext: ProviderContext;
}): Promise<EpisodeLink[]> {
  const parsed = new URL(url);
  const imdb = parsed.searchParams.get("imdb") || "";
  const season = Number(parsed.searchParams.get("season") || 1);
  if (!/^tt\d+$/.test(imdb) || !Number.isInteger(season) || season < 1) return [];

  const response = await providerContext.axios.get(
    `${CINEMETA}/meta/series/${imdb}.json`,
    { timeout: 12000, headers: { Accept: "application/json" } },
  );
  const videos = (response.data?.meta?.videos || []).filter(
    (video: any) => Number(video.season) === season && Number(video.episode) > 0,
  );
  return videos
    .sort((a: any, b: any) => Number(a.episode) - Number(b.episode))
    .map((video: any) => ({
      title: video.title || `Episode ${video.episode}`,
      description: video.overview || undefined,
      image: video.thumbnail || undefined,
      link: `streambert://watch?type=series&imdb=${encodeURIComponent(imdb)}&season=${season}&episode=${Number(video.episode)}`,
    }));
}
