const axios = require('axios');
const cheerio = require('cheerio');

const slug = 'speed-and-love'; // Example slug
const url = `https://doramasflix.in/doramas-online/${slug}`;

async function test() {
    try {
        console.log('Fetching:', url);
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Referer': 'https://doramasflix.in/'
            }
        });

        const $ = cheerio.load(data);
        const nextData = $('#__NEXT_DATA__').html();

        if (nextData) {
            const json = JSON.parse(nextData);

            const scan = (obj, path = '') => {
                if (!obj) return;
                if (typeof obj === 'string') {
                    if ((obj.startsWith('http') || obj.startsWith('//')) && (obj.includes('embed') || obj.includes('player') || obj.includes('video'))) {
                        console.log('Found URL candidate at', path, ':', obj);
                    }
                    if (obj.includes('.m3u8') || obj.includes('.mp4')) {
                        console.log('Found Stream candidate at', path, ':', obj);
                    }
                    if (obj.includes('iframe')) {
                        console.log('Found Iframe string at', path, ':', obj);
                    }
                } else if (typeof obj === 'object') {
                    Object.keys(obj).forEach(k => scan(obj[k], path ? `${path}.${k}` : k));
                }
            };
            scan(json);

        } else {
            console.log('No __NEXT_DATA__ found');
        }

    } catch (e) {
        console.error(e);
    }
}

test();
