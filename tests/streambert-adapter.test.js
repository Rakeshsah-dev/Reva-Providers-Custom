const assert = require('node:assert/strict');
const { catalog, genres } = require('../dist/streambert/catalog.js');
const { getPosts, getSearchPosts } = require('../dist/streambert/posts.js');
const { getMeta } = require('../dist/streambert/meta.js');
const { getEpisodes } = require('../dist/streambert/episodes.js');
const { getStream } = require('../dist/streambert/stream.js');

const sampleMeta = {
  id: 'tt0133093', type: 'movie', name: 'The Matrix', moviedb_id: 603,
  poster: 'https://images.example/poster.jpg', background: 'https://images.example/bg.jpg',
  description: 'A sample synopsis', videos: [{ season: 1, episode: 1, title: 'Pilot' }],
};
const context = {
  axios: {
    get: async (url) => url.includes('/catalog/')
      ? { data: { metas: [sampleMeta] } }
      : { data: { meta: sampleMeta } },
    post: async () => ({ data: { data: { Media: null } } }),
  },
};

(async () => {
  assert.equal(catalog.length, 2);
  assert.equal(genres.length, 2);
  const home = await getPosts({ filter: 'movie', page: 1, providerValue: 'streambert', signal: new AbortController().signal, providerContext: context });
  assert.equal(home.length, 1);
  assert.match(home[0].link, /^streambert:\/\/movie\/tt\d+$/);
  const search = await getSearchPosts({ searchQuery: 'matrix', page: 1, providerValue: 'streambert', signal: new AbortController().signal, providerContext: context });
  assert.equal(search.length, 2);
  const info = await getMeta({ link: 'streambert://movie/tt0133093', provider: 'streambert', providerContext: context });
  assert.equal(info.title, 'The Matrix');
  assert.equal(info.tmdbId, '603');
  const episodes = await getEpisodes({ url: 'streambert://season?imdb=tt0133093&season=1', providerContext: context });
  assert.equal(episodes.length, 1);
  const streams = await getStream({ link: 'streambert://watch?type=movie&imdb=tt0133093&tmdb=603', type: 'movie', providerContext: context });
  assert.equal(streams.length, 9);
  assert(streams.every((stream) => stream.type === 'iframe' && stream.link.startsWith('https://')));
  console.log('Streambert adapter tests passed.');
})().catch((error) => { console.error(error); process.exit(1); });
