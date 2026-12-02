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
exports.getPosts = getPosts;
exports.getSearchPosts = getSearchPosts;
const CINEMETA = "https://v3-cinemeta.strem.io";
function makePost(item, type) {
    const id = String((item === null || item === void 0 ? void 0 : item.id) || "").trim();
    const title = String((item === null || item === void 0 ? void 0 : item.name) || "").trim();
    if (!id || !/^tt\d+$/.test(id) || !title)
        return null;
    const rating = item.imdbRating ? `${item.imdbRating}★` : undefined;
    return {
        title: item.releaseInfo ? `${title} (${item.releaseInfo})` : title,
        link: `streambert://${type}/${id}`,
        image: item.poster || item.background || "",
        tag: rating,
        provider: "streambert",
    };
}
function fetchCatalog(type, page, search, providerContext, signal) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const skip = Math.max(0, page - 1) * 20;
        const searchPath = search.trim()
            ? `/catalog/${type}/top/search=${encodeURIComponent(search.trim())}.json?skip=${skip}`
            : `/catalog/${type}/top.json?skip=${skip}`;
        const response = yield providerContext.axios.get(`${CINEMETA}${searchPath}`, {
            signal,
            timeout: 12000,
            headers: { Accept: "application/json", "User-Agent": "Reva-Streambert-Provider/1.0" },
        });
        const metas = ((_a = response.data) === null || _a === void 0 ? void 0 : _a.metas) || [];
        return metas
            .map((item) => makePost(item, type))
            .filter((item) => Boolean(item));
    });
}
function getPosts(_a) {
    return __awaiter(this, arguments, void 0, function* ({ filter, page = 1, providerContext, signal, }) {
        const type = filter === "series" ? "series" : "movie";
        try {
            return yield fetchCatalog(type, page, "", providerContext, signal);
        }
        catch (error) {
            console.warn("Streambert catalog failed:", error);
            return [];
        }
    });
}
function getSearchPosts(_a) {
    return __awaiter(this, arguments, void 0, function* ({ searchQuery, page = 1, providerContext, signal, }) {
        const [movies, series] = yield Promise.all([
            fetchCatalog("movie", page, searchQuery, providerContext, signal).catch(() => []),
            fetchCatalog("series", page, searchQuery, providerContext, signal).catch(() => []),
        ]);
        const seen = new Set();
        return [...movies, ...series].filter((post) => {
            if (seen.has(post.link))
                return false;
            seen.add(post.link);
            return true;
        });
    });
}
