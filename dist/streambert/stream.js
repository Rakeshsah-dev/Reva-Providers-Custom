// @vega-provider streambert
// @vega-version 1.0
"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStream = getStream;
const SOURCES = [
    { id: "vidsrc", label: "VidSrc", movie: (id) => `https://vsembed.su/embed/movie/${id}`, tv: (id, s, e) => `https://vsembed.su/embed/tv/${id}/${s}/${e}` },
    { id: "vidfast", label: "Vidfast", movie: (id) => `https://vidfast.vc/movie/${id}`, tv: (id, s, e) => `https://vidfast.vc/tv/${id}/${s}/${e}` },
    { id: "vidlove", label: "Vidlove", movie: (id) => `https://player.vidlove.cc/embed/movie/${id}`, tv: (id, s, e) => `https://player.vidlove.cc/embed/tv/${id}/${s}/${e}` },
    { id: "aether", label: "Aether", note: "Multi-language", movie: (id) => `https://aether.ist/media/tmdb-movie-${id}`, tv: (id, s, e) => `https://aether.ist/media/tmdb-tv-${id}/${s}/${e}` },
    { id: "vidrift", label: "Vidrift", note: "Multi-language", movie: (id) => `https://embed.vidrift.net/embed/movie/${id}`, tv: (id, s, e) => `https://embed.vidrift.net/embed/tv/${id}/${s}/${e}` },
    { id: "vidnest", label: "Vidnest", movie: (id) => `https://vidnest.fun/movie/${id}`, tv: (id, s, e) => `https://vidnest.fun/tv/${id}/${s}/${e}` },
    { id: "devideosrc", label: "DeVideoSrc", idType: "imdb", movie: (id) => `https://devideosrc.co/custom/movie/${id}`, tv: (id, s, e) => `https://devideosrc.co/custom/serial/${id}/${s}/${e}` },
    { id: "frembed", label: "Frembed", movie: (id) => `https://frembed.uno/embed/movie/${id}`, tv: (id, s, e) => `https://frembed.uno/embed/serie/${id}?sa=${s}&epi=${e}` },
    { id: "kinohub", label: "KinoHub", note: "Movie only", movie: (id) => `https://on.kinohub.vip/movie/${id}` },
];
function parseWatchLink(link) {
    const url = new URL(link);
    return {
        type: url.searchParams.get("type") === "series" ? "series" : "movie",
        imdb: url.searchParams.get("imdb") || "",
        tmdb: url.searchParams.get("tmdb") || "",
        season: Number(url.searchParams.get("season") || 1),
        episode: Number(url.searchParams.get("episode") || 1),
    };
}
function getStream(_a) {
    return __awaiter(this, arguments, void 0, function* ({ link, providerContext, }) {
        var _b, _c, _d, _e, _f, _g, _h, _j, _k;
        const item = parseWatchLink(link);
        if (!/^tt\d+$/.test(item.imdb))
            return [];
        if (item.type === "series" && (!Number.isInteger(item.season) || !Number.isInteger(item.episode) || item.season < 1 || item.episode < 1))
            return [];
        let tmdbId = item.tmdb;
        if (!tmdbId) {
            try {
                const response = yield providerContext.axios.get(`https://v3-cinemeta.strem.io/meta/${item.type}/${item.imdb}.json`, { timeout: 10000, headers: { Accept: "application/json" } });
                tmdbId = String(((_c = (_b = response.data) === null || _b === void 0 ? void 0 : _b.meta) === null || _c === void 0 ? void 0 : _c.moviedb_id) || "");
            }
            catch (_l) {
                tmdbId = "";
            }
        }
        const streams = [];
        for (const source of SOURCES) {
            const id = source.idType === "imdb" ? item.imdb : tmdbId;
            if (!id)
                continue;
            if (item.type === "series" && !source.tv)
                continue;
            const streamUrl = item.type === "movie"
                ? source.movie(id)
                : source.tv(id, item.season, item.episode);
            streams.push({
                server: source.note ? `${source.label} · ${source.note}` : source.label,
                link: streamUrl,
                type: "iframe",
                headers: { Referer: new URL(streamUrl).origin },
                subtitles: [],
            });
        }
        // Streambert also supports an AniList-based Vidnest route for anime.
        // Resolve by title only for series; ordinary movie/TV sources remain available
        // even when AniList has no confident match.
        if (item.type === "series") {
            try {
                const metaResponse = yield providerContext.axios.get(`https://v3-cinemeta.strem.io/meta/series/${item.imdb}.json`, { timeout: 10000, headers: { Accept: "application/json" } });
                const title = String(((_e = (_d = metaResponse.data) === null || _d === void 0 ? void 0 : _d.meta) === null || _e === void 0 ? void 0 : _e.name) || "").trim();
                if (title) {
                    const aniResponse = yield providerContext.axios.post("https://graphql.anilist.co", {
                        query: "query ($search: String) { Media(search: $search, type: ANIME, sort: SEARCH_MATCH) { id title { romaji english native } } }",
                        variables: { search: title },
                    }, { timeout: 10000, headers: { "Content-Type": "application/json", Accept: "application/json" } });
                    const anime = (_g = (_f = aniResponse.data) === null || _f === void 0 ? void 0 : _f.data) === null || _g === void 0 ? void 0 : _g.Media;
                    const titles = [(_h = anime === null || anime === void 0 ? void 0 : anime.title) === null || _h === void 0 ? void 0 : _h.romaji, (_j = anime === null || anime === void 0 ? void 0 : anime.title) === null || _j === void 0 ? void 0 : _j.english, (_k = anime === null || anime === void 0 ? void 0 : anime.title) === null || _k === void 0 ? void 0 : _k.native]
                        .filter(Boolean).map((value) => value.toLowerCase());
                    const normalized = title.toLowerCase();
                    const titleMatches = titles.some((value) => value === normalized || value.includes(normalized) || normalized.includes(value));
                    if ((anime === null || anime === void 0 ? void 0 : anime.id) && titleMatches) {
                        for (const language of ["sub", "dub"]) {
                            streams.push({
                                server: `Vidnest Anime (${language.toUpperCase()})`,
                                link: `https://vidnest.fun/anime/${anime.id}/${item.episode}/${language}`,
                                type: "iframe",
                                headers: { Referer: "https://vidnest.fun/" },
                                subtitles: [],
                            });
                        }
                    }
                }
            }
            catch (error) {
                console.warn("Streambert AniList lookup skipped:", error);
            }
        }
        return streams;
    });
}
