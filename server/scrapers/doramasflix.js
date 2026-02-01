const axios = require('axios');
const cheerio = require('cheerio');

const BASE_URL = 'https://doramasflix.in';

const getHome = async () => {
    try {
        const { data } = await axios.get(BASE_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Referer': 'https://doramasflix.in/'
            }
        });
        const $ = cheerio.load(data);
        const nextDataScript = $('#__NEXT_DATA__').html();
        if (!nextDataScript) {
            console.error('DoramasFlix: __NEXT_DATA__ not found');
            return { featured: [], recent: [] };
        }

        const json = JSON.parse(nextDataScript);
        const apolloState = json.props?.pageProps?.apolloState || {};

        const dramas = [];

        Object.keys(apolloState).forEach(key => {
            if (key.startsWith('Dorama:')) {
                const item = apolloState[key];
                if (item.name && item.slug && item.poster_path) {
                    dramas.push({
                        title: item.name,
                        image: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
                        banner: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : null,
                        slug: item.slug,
                        link: `/doramas-online/${item.slug}`,
                        id: `df-${item.slug}`,
                        rating: item.vote_average || 0
                    });
                }
            }
        });

        return {
            featured: dramas.slice(0, 5),
            recent: dramas.slice(5, 20)
        };

    } catch (error) {
        console.error('Error scraping DoramasFlix Home:', error.message);
        return { featured: [], recent: [] };
    }
};

const getDetails = async (id) => {
    try {
        const slug = id.replace('df-', '');
        const { data } = await axios.get(`${BASE_URL}/doramas-online/${slug}`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Referer': 'https://doramasflix.in/'
            }
        });
        const $ = cheerio.load(data);
        const nextDataScript = $('#__NEXT_DATA__').html();
        if (!nextDataScript) return null;

        const json = JSON.parse(nextDataScript);
        const apolloState = json.props?.pageProps?.apolloState || {};

        let dorama = null;
        Object.keys(apolloState).forEach(key => {
            if (key.startsWith('Dorama:') && apolloState[key].slug === slug) {
                dorama = apolloState[key];
            }
        });

        if (!dorama) return null;

        let cast = [];
        if (dorama.cast && dorama.cast.json) {
            cast = dorama.cast.json.map(c => c.name);
        }

        const episodes = [];
        if (dorama.isTVShow === false) {
            episodes.push({
                number: 1,
                title: "Filme Completo",
                id: `df-${slug}-movie`,
                url: `/doramas-online/${slug}`
            });
        }

        return {
            title: dorama.name,
            synopsis: dorama.overview,
            image: `https://image.tmdb.org/t/p/w500${dorama.poster_path}`,
            banner: dorama.backdrop_path ? `https://image.tmdb.org/t/p/original${dorama.backdrop_path}` : null,
            cast,
            year: dorama.first_air_date ? dorama.first_air_date.substring(0, 4) : '',
            status: dorama.status || 'Unknown',
            episodes
        };

    } catch (error) {
        console.error('Error scraping DoramasFlix Details:', error.message);
        return null;
    }
};

const getEpisode = async (id) => {
    try {
        // id format: df-slug-movie or df-slug-epX
        let slug = id.replace('df-', '');
        if (slug.endsWith('-movie')) slug = slug.replace('-movie', '');

        // For now, DoramasFlix scraping is limited.
        // We will try to fetch the page and find an iframe.
        // But since we can't play iframes in video.js easily without type handling,
        // we might return null or handle it differently.

        // Let's at least return the page URL as a placeholder or try to find a source.
        const { data } = await axios.get(`${BASE_URL}/doramas-online/${slug}`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Referer': 'https://doramasflix.in/'
            }
        });

        // Simple check for m3u8 or mp4
        const matches = data.match(/(https?:\/\/[^\s"']+\.(m3u8|mp4))/);
        if (matches) {
            return { streamUrl: matches[1] };
        }

        // Return null if no direct stream found
        console.log('DoramasFlix: No direct stream found for', slug);
        return { streamUrl: null };

    } catch (error) {
        console.error('Error scraping DoramasFlix Episode:', error.message);
        return { streamUrl: null };
    }
};

const search = async (query) => {
    return [];
};

module.exports = { getHome, search, getDetails, getEpisode };
