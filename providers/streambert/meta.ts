import { Info, ProviderContext, Link } from "../types";

const CINEMETA = "https://v3-cinemeta.strem.io";

type Video = {
  id?: string;
  title?: string;
  season?: number;
  episode?: number;
  released?: string;
  overview?: string;
  thumbnail?: string;
};

type Meta = {
  id?: string;
  type?: string;
  name?: string;
  poster?: string;
  background?: string;
  description?: string;
  imdbRating?: string;
  genres?: string[];
  cast?: string[];
  moviedb_id?: string | number;
  videos?: Video[];
};

export async function getMeta({
  link,
  providerContext,
}: {
  link: string;
  provider: string;
  providerContext: ProviderContext;
}): Promise<Info> {
  const match = link.match(/^streambert:\/\/(movie|series)\/(tt\d+)/i);
  if (!match) throw new Error("Invalid Streambert media link");
  const type = match[1].toLowerCase() === "series" ? "series" : "movie";
  const imdbId = match[2];
  const response = await providerContext.axios.get(
    `${CINEMETA}/meta/${type}/${imdbId}.json`,
    { timeout: 12000, headers: { Accept: "application/json" } },
  );
  const meta: Meta | undefined = response.data?.meta;
  if (!meta?.name) throw new Error("Cinemeta did not return title metadata");

  const links: Link[] = [];
  if (type === "movie") {
    links.push({
      title: "Play Movie",
      quality: "Streambert sources",
      episodesLink: `streambert://watch?type=movie&imdb=${encodeURIComponent(imdbId)}&tmdb=${encodeURIComponent(String(meta.moviedb_id || ""))}`,
    });
  } else {
    const seasons = [...new Set((meta.videos || [])
      .map((video) => Number(video.season))
      .filter((season) => Number.isInteger(season) && season > 0))].sort((a, b) => a - b);
    for (const season of seasons) {
      links.push({
        title: `Season ${season}`,
        quality: `S${season}`,
        episodesLink: `streambert://season?imdb=${encodeURIComponent(imdbId)}&season=${season}`,
      });
    }
    if (!links.length) {
      links.push({
        title: "Episodes",
        quality: "Series",
        episodesLink: `streambert://season?imdb=${encodeURIComponent(imdbId)}&season=1`,
      });
    }
  }

  return {
    title: meta.name,
    image: meta.background || meta.poster || "",
    poster: meta.poster || undefined,
    synopsis: meta.description || "",
    imdbId,
    tmdbId: meta.moviedb_id ? String(meta.moviedb_id) : undefined,
    type,
    tags: meta.genres || undefined,
    cast: meta.cast || undefined,
    rating: meta.imdbRating || undefined,
    linkList: links,
  };
}
