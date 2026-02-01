const axios = require('axios');
const cheerio = require('cheerio');

const BASE_URL = 'https://www.doramogo.net';

const getHome = async () => {
    try {
        const { data } = await axios.get(BASE_URL, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
        });
        const $ = cheerio.load(data);

        const featured = [];
        $('.swiper-slide .movie-card').each((i, el) => {
            const title = $(el).find('.title').text().trim();
            const bgStyle = $(el).find('.bg-image').attr('style');
            const imgMatch = bgStyle ? bgStyle.match(/url\('([^']+)'\)/) : null;
            const image = imgMatch ? imgMatch[1] : '';
            const rating = $(el).find('.rating').text().trim();
            const year = $(el).find('.year').text().trim();
            const link = $(el).find('a.watch-now').attr('href');

            if (title) {
                featured.push({ title, image, rating, year, link, id: link?.split('/').pop() });
            }
        });

        const recent = [];
        $('.episode-card').each((i, el) => {
            const title = $(el).find('.episode-info h3 a').text().trim();
            const episode = $(el).find('.episode-info p').text().trim();
            const image = $(el).find('img').attr('src');
            const link = $(el).find('.episode-image-container a').attr('href');

            if (title) {
                recent.push({ title, episode, image, link, id: link?.split('/').pop() });
            }
        });

        return { featured, recent };
    } catch (error) {
        console.error('Error scraping Doramogo Home:', error.message);
        return { featured: [], recent: [] };
    }
};

const getDetails = async (id) => {
    try {
        const url = `${BASE_URL}/series/${id}`;
        const { data } = await axios.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
        });
        const $ = cheerio.load(data);

        const title = $('.detail h1').text().trim();
        const originalTitle = $('.detail p.text-white.text-opacity-75').text().split('/')[0]?.trim();

        // Background image
        const bgStyle = $('#info_drama .absolute').attr('style');
        const bgMatch = bgStyle ? bgStyle.match(/url\('([^']+)'\)/) : null;
        const background = bgMatch ? bgMatch[1] : '';

        const poster = $('.thumbnail img').attr('src');
        const synopsis = $('#sinopse-text').text().trim();

        const details = {};
        $('.casts .text-white').each((i, el) => {
            const key = $(el).find('b').text().replace(':', '').trim();
            const value = $(el).text().replace(key + ':', '').trim();
            if (key) details[key] = value;
        });

        const episodes = [];
        $('.dorama-one-episode-item').each((i, el) => {
            const epTitle = $(el).find('.episode-title').text().trim();
            const startEp = $(el).find('.dorama-one-episode-number').text().trim();
            const link = $(el).attr('href');
            // Extract meaningful ID from link (e.g., season-1/episode-01)
            // Link format: https://www.doramogo.net/series/pousando-no-amor/temporada-1/episodio-01
            const parts = link.split('/');
            const epId = parts.slice(parts.length - 2).join('/'); // temporada-1/episodio-01

            episodes.push({ title: `${startEp} - ${epTitle}`, link, id: `${id}/${epId}` });
        });

        return { id, title, originalTitle, background, poster, synopsis, details, episodes };
    } catch (error) {
        console.error('Error scraping Doramogo Details:', error.message);
        return null;
    }
};

const getEpisode = async (fullId) => {
    // fullId expected format: slug/temporada-X/episodio-Y
    try {
        const url = `${BASE_URL}/series/${fullId}`;
        const { data } = await axios.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
        });

        // Extract stream URL logic
        // We need to find PRIMARY_URL and urlConfig from the script
        const scriptContent = data.match(/var urlConfig = \{([^}]+)\}/)?.[1] || data.match(/const urlConfig = \{([^}]+)\}/)?.[1];
        const primaryUrlMatch = data.match(/const PRIMARY_URL = "([^"]+)"/);

        let streamUrl = '';

        // Check if we found the script containing the config
        if (scriptContent && primaryUrlMatch) {
            const primaryUrl = primaryUrlMatch[1];

            // Naive parsing of the config object properties
            const getVal = (key) => {
                const match = scriptContent.match(new RegExp(`${key}:\\s*["']?([^,"'\\s]+)["']?`));
                return match ? match[1] : null;
            };

            const slug = getVal('slug');
            let temporada = getVal('temporada');
            let episodio = getVal('episodio');

            // If values are not found in config, try alternate scraping
            if (!slug) {
                // fallback
            }

            if (slug && temporada && episodio) {
                // Reconstruct the logic: determine path
                const pt = slug.charAt(0).toUpperCase();
                const tempNum = String(temporada).padStart(2, "0");
                const epNum = String(episodio).padStart(2, "0");

                // Construct URL
                // Common format: https://cdn.doramogo.net/P/pousando-no-amor/01-temporada/01/stream.m3u8
                // Need to match exactly what is in the site structure
                // Sometimes primaryUrl has trailing slash, sometimes not
                const baseUrl = primaryUrl.endsWith('/') ? primaryUrl : primaryUrl + '/';
                streamUrl = `${baseUrl}${pt}/${slug}/${tempNum}-temporada/${epNum}/stream.m3u8`;
            }
        }

        // Fallback: Check for generic m3u8 link if the constructed one fails or script parsing fails
        if (!streamUrl) {
            const matches = data.match(/(https?:\/\/[^\s"']+\.m3u8)/);
            if (matches) {
                streamUrl = matches[1];
            }
        }

        return { streamUrl };

    } catch (error) {
        console.error('Error scraping Doramogo Episode:', error.message);
        return { streamUrl: null };
    }
};

const search = async (query) => {
    try {
        const url = `${BASE_URL}/?s=${encodeURIComponent(query)}`;
        const { data } = await axios.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
        });
        const $ = cheerio.load(data);

        const results = [];
        // Assuming search results have similar structure to home or specific search classes
        // Based on previous session notes: .doramogo-search-result-card etc might be used? 
        // Or often it uses same .movie-card or .episode-card classes

        // Let's try generalized selection if specific classes aren't certain
        // but try to match what getHome uses if possible

        $('.result-item, .movie-card, article').each((i, el) => {
            const title = $(el).find('.title, h3, h2').text().trim();
            const link = $(el).find('a').attr('href');
            const img = $(el).find('img').attr('src');

            // Extract ID
            let id = link?.split('/').pop();
            if (link?.includes('/series/')) {
                // Clean up if needed
            }

            if (title && link) {
                results.push({
                    title,
                    image: img,
                    link,
                    id: id,
                    type: 'series' // Default assumption
                });
            }
        });

        return results;

    } catch (error) {
        console.error('Error scraping Doramogo Search:', error.message);
        return [];
    }
};

module.exports = { getHome, getDetails, getEpisode, search };
