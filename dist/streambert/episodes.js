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
exports.getEpisodes = getEpisodes;
const CINEMETA = "https://v3-cinemeta.strem.io";
function getEpisodes(_a) {
    return __awaiter(this, arguments, void 0, function* ({ url, providerContext, }) {
        var _b, _c;
        const parsed = new URL(url);
        const imdb = parsed.searchParams.get("imdb") || "";
        const season = Number(parsed.searchParams.get("season") || 1);
        if (!/^tt\d+$/.test(imdb) || !Number.isInteger(season) || season < 1)
            return [];
        const response = yield providerContext.axios.get(`${CINEMETA}/meta/series/${imdb}.json`, { timeout: 12000, headers: { Accept: "application/json" } });
        const videos = (((_c = (_b = response.data) === null || _b === void 0 ? void 0 : _b.meta) === null || _c === void 0 ? void 0 : _c.videos) || []).filter((video) => Number(video.season) === season && Number(video.episode) > 0);
        return videos
            .sort((a, b) => Number(a.episode) - Number(b.episode))
            .map((video) => ({
            title: video.title || `Episode ${video.episode}`,
            description: video.overview || undefined,
            image: video.thumbnail || undefined,
            link: `streambert://watch?type=series&imdb=${encodeURIComponent(imdb)}&season=${season}&episode=${Number(video.episode)}`,
        }));
    });
}
