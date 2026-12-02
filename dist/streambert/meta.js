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
exports.getMeta = getMeta;
const CINEMETA = "https://v3-cinemeta.strem.io";
function getMeta(_a) {
    return __awaiter(this, arguments, void 0, function* ({ link, providerContext, }) {
        var _b;
        const match = link.match(/^streambert:\/\/(movie|series)\/(tt\d+)/i);
        if (!match)
            throw new Error("Invalid Streambert media link");
        const type = match[1].toLowerCase() === "series" ? "series" : "movie";
        const imdbId = match[2];
        const response = yield providerContext.axios.get(`${CINEMETA}/meta/${type}/${imdbId}.json`, { timeout: 12000, headers: { Accept: "application/json" } });
        const meta = (_b = response.data) === null || _b === void 0 ? void 0 : _b.meta;
        if (!(meta === null || meta === void 0 ? void 0 : meta.name))
            throw new Error("Cinemeta did not return title metadata");
        const links = [];
        if (type === "movie") {
            links.push({
                title: "Play Movie",
                quality: "Streambert sources",
                episodesLink: `streambert://watch?type=movie&imdb=${encodeURIComponent(imdbId)}&tmdb=${encodeURIComponent(String(meta.moviedb_id || ""))}`,
            });
        }
        else {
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
    });
}
