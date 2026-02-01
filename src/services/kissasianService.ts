// =============================================
// EuDorama - KissAsian Content Service
// Serviço de scraping para integrar conteúdo do KissAsian
// =============================================

import type { Drama, Episode, HomePageData } from '../types';

const BASE_URL = 'https://kissasian.cam';
const CORS_PROXIES = [
    'https://api.allorigins.win/raw?url=',
    'https://corsproxy.io/?',
    'https://api.codetabs.com/v1/proxy?quest=',
];

// Cache para evitar requisições repetidas
const cache = new Map<string, { data: string; timestamp: number }>();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutos

// Fetch com proxy CORS e fallback
async function fetchWithProxy(url: string): Promise<string> {
    // Verificar cache
    const cached = cache.get(url);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }

    let lastError: Error | null = null;

    for (const proxy of CORS_PROXIES) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);

            const response = await fetch(`${proxy}${encodeURIComponent(url)}`, {
                signal: controller.signal,
                headers: { 'Accept': 'text/html,application/xhtml+xml' }
            });

            clearTimeout(timeoutId);

            if (!response.ok) continue;

            const html = await response.text();
            if (html.length < 500) continue;

            // Salvar no cache
            cache.set(url, { data: html, timestamp: Date.now() });
            return html;
        } catch (error) {
            lastError = error as Error;
            continue;
        }
    }

    throw lastError || new Error('Todos os proxies falharam');
}

// Parser HTML
function parseHTML(html: string): Document {
    return new DOMParser().parseFromString(html, 'text/html');
}

// Extrair slug de URL
function extractSlug(url: string): string {
    return url.replace(BASE_URL, '').replace(/^\//, '').replace(/\/$/, '').split('/').pop() || '';
}

// Extrair slug da série de um episódio
function getSeriesSlug(episodeSlug: string): string {
    const match = episodeSlug.match(/^(.+?)-episode-\d+/);
    return match ? match[1] : episodeSlug;
}

// Extrair número do episódio
function getEpisodeNumber(slug: string): number {
    const match = slug.match(/-episode-(\d+)/);
    return match ? parseInt(match[1]) : 1;
}

// Extrair imagem de poster
function extractPosterUrl(html: string, slug: string): string {
    // Tentar encontrar imagem de poster no HTML
    const imgMatch = html.match(/class="[^"]*poster[^"]*"[^>]*src="([^"]+)"/i);
    if (imgMatch) return imgMatch[1];

    const dataImgMatch = html.match(/data-src="([^"]+(?:poster|cover|thumb)[^"]+)"/i);
    if (dataImgMatch) return dataImgMatch[1];

    const anyImgMatch = html.match(/<img[^>]+src="(https:\/\/kissasian\.cam\/wp-content\/uploads\/[^"]+)"/i);
    if (anyImgMatch) return anyImgMatch[1];

    return '';
}

// =============================================
// Funções principais de busca
// =============================================

// Buscar página inicial
export async function fetchHomePage(): Promise<HomePageData> {
    try {
        const html = await fetchWithProxy(BASE_URL);
        const doc = parseHTML(html);

        const allDramas: Drama[] = [];
        const seenSlugs = new Set<string>();

        // Buscar todos os links de episódios/séries
        doc.querySelectorAll('a[href*="kissasian.cam"]').forEach(link => {
            const href = link.getAttribute('href') || '';
            if (!href || href === BASE_URL + '/') return;

            // Ignorar páginas não-conteúdo
            if (href.includes('/page/') || href.includes('?') ||
                href.includes('/az-list') || href.includes('/schedule') ||
                href.includes('/bookmark') || href.includes('/random')) return;

            let slug = extractSlug(href);
            if (!slug || slug.length < 3) return;

            // Converter episódio para série
            const seriesSlug = getSeriesSlug(slug);
            if (seenSlugs.has(seriesSlug)) return;
            seenSlugs.add(seriesSlug);

            // Extrair título
            let title = link.textContent?.trim() || '';
            title = title.replace(/Episode \d+/gi, '').replace(/Ep \d+/gi, '').trim();
            if (!title || title.length < 2) {
                title = seriesSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            }

            // Detectar status
            const parentText = link.closest('article, li, div')?.textContent?.toLowerCase() || '';
            const isCompleted = parentText.includes('completed');
            const isMovie = parentText.includes('movie');

            allDramas.push({
                slug: seriesSlug,
                title,
                thumbnail: '',
                genres: [],
                genresPt: [],
                status: isCompleted ? 'completed' : 'ongoing',
                statusPt: isCompleted ? 'Finalizado' : 'Em Andamento',
                isMovie
            });
        });

        // Adicionar dados mock se necessário
        if (allDramas.length < 10) {
            allDramas.push(...getMockDramas());
        }

        return {
            featured: allDramas.slice(0, 4),
            hotSeries: allDramas.slice(0, 12),
            latestReleases: allDramas.slice(0, 20),
            recommendations: allDramas.slice(4, 16),
            popular: allDramas.slice(0, 12),
            ongoing: allDramas.filter(d => d.status === 'ongoing').slice(0, 12),
            movies: allDramas.filter(d => d.isMovie).slice(0, 8)
        };
    } catch (error) {
        console.error('[KissAsian] Erro na página inicial:', error);
        const mock = getMockDramas();
        return {
            featured: mock.slice(0, 4),
            hotSeries: mock,
            latestReleases: mock,
            recommendations: mock.slice(4),
            popular: mock,
            ongoing: mock.filter(d => d.status === 'ongoing'),
            movies: mock.filter(d => d.isMovie)
        };
    }
}

// Buscar detalhes de uma série
export async function fetchSeriesDetail(slug: string): Promise<Drama | null> {
    try {
        // Tentar URL de série primeiro
        let html = '';
        try {
            html = await fetchWithProxy(`${BASE_URL}/series/${slug}/`);
        } catch {
            // Tentar URL de episódio para pegar info da série
            html = await fetchWithProxy(`${BASE_URL}/${slug}-episode-1/`);
        }

        const doc = parseHTML(html);

        // Título
        const title = doc.querySelector('h1, .entry-title, .title')?.textContent?.trim() ||
            slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

        // Poster
        const thumbnail = extractPosterUrl(html, slug);

        // Sinopse
        const synopsis = doc.querySelector('.synopsis, .description, .entry-content p')?.textContent?.trim() ||
            'Sinopse não disponível no momento.';

        // Gêneros
        const genres: string[] = [];
        doc.querySelectorAll('[href*="/genres/"], [href*="/genre/"]').forEach(g => {
            const genre = g.textContent?.trim();
            if (genre && !genres.includes(genre)) genres.push(genre);
        });

        // Elenco
        const cast: string[] = [];
        doc.querySelectorAll('[href*="/cast/"], [href*="/star/"]').forEach(c => {
            const name = c.textContent?.trim();
            if (name && !cast.includes(name)) cast.push(name);
        });

        // Status
        const isCompleted = html.toLowerCase().includes('completed');

        // Episódios
        const episodes: Episode[] = [];
        const seenNumbers = new Set<number>();

        doc.querySelectorAll('a[href*="-episode-"]').forEach(link => {
            const href = link.getAttribute('href') || '';
            const num = getEpisodeNumber(href);
            if (num && !seenNumbers.has(num)) {
                seenNumbers.add(num);
                episodes.push({
                    slug: extractSlug(href),
                    title: `Episódio ${num}`,
                    number: num
                });
            }
        });

        episodes.sort((a, b) => a.number - b.number);

        // Se não encontrou episódios, criar lista padrão
        if (episodes.length === 0) {
            for (let i = 1; i <= 16; i++) {
                episodes.push({
                    slug: `${slug}-episode-${i}`,
                    title: `Episódio ${i}`,
                    number: i
                });
            }
        }

        return {
            slug,
            title,
            thumbnail,
            synopsis,
            synopsisPt: synopsis,
            genres,
            genresPt: genres,
            cast,
            status: isCompleted ? 'completed' : 'ongoing',
            statusPt: isCompleted ? 'Finalizado' : 'Em Andamento',
            episodes
        };
    } catch (error) {
        console.error('[KissAsian] Erro ao buscar série:', error);

        // Retornar dados básicos
        const episodes: Episode[] = [];
        for (let i = 1; i <= 16; i++) {
            episodes.push({
                slug: `${slug}-episode-${i}`,
                title: `Episódio ${i}`,
                number: i
            });
        }

        return {
            slug,
            title: slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            thumbnail: '',
            synopsis: 'Sinopse não disponível.',
            synopsisPt: 'Sinopse não disponível.',
            genres: ['Drama'],
            genresPt: ['Drama'],
            cast: [],
            status: 'ongoing',
            statusPt: 'Em Andamento',
            episodes
        };
    }
}

// Interface para servidor de vídeo
export interface VideoServer {
    name: string;
    url: string;
    type: 'embed' | 'download';
}

// Links que bloqueiam iframe - não usar
const BLOCKED_DOMAINS = [
    'ouo.io', 'ouo.press', 'bit.ly', 'adf.ly', 'bc.vc',
    'linkvertise', 'shrinkme', 'exe.io', 'fc.lc'
];

// Verificar se URL é bloqueada
function isBlockedUrl(url: string): boolean {
    return BLOCKED_DOMAINS.some(domain => url.includes(domain));
}

// Extrair domínio de URL
function getDomain(url: string): string {
    try {
        return new URL(url).hostname.replace('www.', '');
    } catch {
        return '';
    }
}

// Buscar episódio e players
export async function fetchEpisode(episodeSlug: string): Promise<{
    iframeUrl: string;
    servers: VideoServer[];
    seriesSlug: string;
    episodeNumber: number;
} | null> {
    const seriesSlug = getSeriesSlug(episodeSlug);
    const episodeNumber = getEpisodeNumber(episodeSlug);

    try {
        const html = await fetchWithProxy(`${BASE_URL}/${episodeSlug}/`);
        const doc = parseHTML(html);

        const servers: VideoServer[] = [];
        let iframeUrl = '';

        // 1. Buscar iframe principal de player
        doc.querySelectorAll('iframe').forEach(iframe => {
            const src = iframe.getAttribute('src') || iframe.getAttribute('data-src') || '';
            if (!src) return;

            let fullUrl = src.startsWith('http') ? src : 'https:' + src;

            // Ignorar URLs bloqueadas
            if (isBlockedUrl(fullUrl)) return;

            // Aceitar apenas URLs de player/embed conhecidos
            const validPatterns = [
                'streamtape', 'doodstream', 'dood.', 'mixdrop', 'streamwish',
                'filelions', 'mp4upload', 'vidoza', 'vtube', 'upstream',
                'player', 'embed', 'stream', 'video'
            ];

            if (validPatterns.some(p => fullUrl.toLowerCase().includes(p))) {
                if (!iframeUrl) iframeUrl = fullUrl;

                // Determinar nome do servidor
                let name = 'Player';
                if (fullUrl.includes('streamtape')) name = 'Streamtape';
                else if (fullUrl.includes('dood')) name = 'DoodStream';
                else if (fullUrl.includes('mixdrop')) name = 'MixDrop';
                else if (fullUrl.includes('streamwish')) name = 'StreamWish';
                else if (fullUrl.includes('filelions')) name = 'FileLions';
                else if (fullUrl.includes('mp4upload')) name = 'MP4Upload';
                else if (fullUrl.includes('vidoza')) name = 'Vidoza';

                servers.push({
                    name,
                    url: fullUrl,
                    type: 'embed'
                });
            }
        });

        // 2. Buscar em scripts por URLs de player
        doc.querySelectorAll('script').forEach(script => {
            const content = script.textContent || '';

            // Buscar URLs de embed em variáveis JavaScript
            const urlPatterns = [
                /src\s*[:=]\s*["'](https?:\/\/[^"']+(?:embed|player|stream)[^"']*)/gi,
                /["'](https?:\/\/(?:streamtape|dood|mixdrop|streamwish|filelions|mp4upload|vidoza)[^"']+)/gi,
                /file\s*[:=]\s*["'](https?:\/\/[^"']+\.(?:m3u8|mp4)[^"']*)/gi,
            ];

            for (const pattern of urlPatterns) {
                const matches = content.matchAll(pattern);
                for (const match of matches) {
                    const url = match[1];
                    if (url && !isBlockedUrl(url) && !servers.some(s => s.url === url)) {
                        const domain = getDomain(url);
                        servers.push({
                            name: domain || 'Servidor',
                            url,
                            type: 'embed'
                        });
                    }
                }
            }
        });

        // 3. Se não encontrou nada, buscar links alternativos
        if (servers.length === 0) {
            doc.querySelectorAll('a').forEach(link => {
                const href = link.getAttribute('href') || '';
                if (!href || href.includes('kissasian') || isBlockedUrl(href)) return;

                const text = (link.textContent || '').toLowerCase();
                const validServers = ['streamtape', 'dood', 'mixdrop', 'mp4upload', 'vidoza'];

                for (const server of validServers) {
                    if (href.includes(server) || text.includes(server)) {
                        servers.push({
                            name: server.charAt(0).toUpperCase() + server.slice(1),
                            url: href,
                            type: 'embed'
                        });
                        break;
                    }
                }
            });
        }

        // Usar primeira URL válida como iframe principal
        if (!iframeUrl && servers.length > 0) {
            iframeUrl = servers[0].url;
        }

        console.log('[KissAsian] Servidores encontrados:', servers.length);

        return {
            iframeUrl,
            servers,
            seriesSlug,
            episodeNumber
        };
    } catch (error) {
        console.error('[KissAsian] Erro ao buscar episódio:', error);
        return {
            iframeUrl: '',
            servers: [],
            seriesSlug,
            episodeNumber
        };
    }
}


// Buscar lista de séries
export async function fetchSeriesList(page: number = 1): Promise<Drama[]> {
    try {
        const html = await fetchWithProxy(`${BASE_URL}/series${page > 1 ? `?page=${page}` : ''}`);
        const doc = parseHTML(html);

        const dramas: Drama[] = [];
        const seen = new Set<string>();

        doc.querySelectorAll('a[href*="/series/"]').forEach(link => {
            const href = link.getAttribute('href') || '';
            const slug = extractSlug(href);
            if (!slug || seen.has(slug)) return;
            seen.add(slug);

            const title = link.textContent?.trim() || slug.replace(/-/g, ' ');
            const parentText = link.closest('article, li')?.textContent?.toLowerCase() || '';

            dramas.push({
                slug,
                title,
                thumbnail: '',
                genres: [],
                genresPt: [],
                status: parentText.includes('completed') ? 'completed' : 'ongoing',
                statusPt: parentText.includes('completed') ? 'Finalizado' : 'Em Andamento'
            });
        });

        return dramas.length > 0 ? dramas : getMockDramas();
    } catch (error) {
        return getMockDramas();
    }
}

// Busca
export async function searchDramas(query: string): Promise<Drama[]> {
    try {
        const html = await fetchWithProxy(`${BASE_URL}/?s=${encodeURIComponent(query)}`);
        const doc = parseHTML(html);

        const results: Drama[] = [];
        const seen = new Set<string>();

        doc.querySelectorAll('a[href*="kissasian.cam"]').forEach(link => {
            const href = link.getAttribute('href') || '';
            let slug = extractSlug(href);
            if (!slug) return;

            slug = getSeriesSlug(slug);
            if (seen.has(slug)) return;
            seen.add(slug);

            const title = link.textContent?.trim().replace(/Episode \d+/gi, '').trim() || '';
            if (!title) return;

            results.push({
                slug,
                title,
                thumbnail: '',
                genres: [],
                genresPt: [],
                status: 'ongoing',
                statusPt: 'Em Andamento'
            });
        });

        return results;
    } catch {
        return getMockDramas().filter(d =>
            d.title.toLowerCase().includes(query.toLowerCase())
        );
    }
}

// Dados mock atualizados
function getMockDramas(): Drama[] {
    return [
        { slug: 'the-judge-returns', title: 'The Judge Returns', thumbnail: '', genres: ['Drama', 'Legal'], genresPt: ['Drama', 'Legal'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'positively-yours', title: 'Positively Yours', thumbnail: '', genres: ['Romance', 'Comedy'], genresPt: ['Romance', 'Comédia'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'the-guilty', title: 'The Guilty', thumbnail: '', genres: ['Thriller', 'Drama'], genresPt: ['Suspense', 'Drama'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'no-tail-to-tell', title: 'No Tail to Tell', thumbnail: '', genres: ['Fantasy', 'Romance'], genresPt: ['Fantasia', 'Romance'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'half-awake', title: 'Half-Awake', thumbnail: '', genres: ['Drama'], genresPt: ['Drama'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'the-inner-eye', title: 'The Inner Eye', thumbnail: '', genres: ['Drama', 'Mystery'], genresPt: ['Drama', 'Mistério'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'gimbap-and-onigiri', title: 'Gimbap and Onigiri', thumbnail: '', genres: ['Romance', 'Comedy'], genresPt: ['Romance', 'Comédia'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'idol-i', title: 'Idol I', thumbnail: '', genres: ['Drama', 'Music'], genresPt: ['Drama', 'Musical'], status: 'completed', statusPt: 'Finalizado' },
        { slug: 'undercover-miss-hong', title: 'Undercover Miss Hong', thumbnail: '', genres: ['Action', 'Comedy'], genresPt: ['Ação', 'Comédia'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'singles-inferno-season-5', title: "Single's Inferno Season 5", thumbnail: '', genres: ['Reality', 'Romance'], genresPt: ['Reality Show', 'Romance'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'to-my-beloved-thief', title: 'To My Beloved Thief', thumbnail: '', genres: ['Romance', 'Drama'], genresPt: ['Romance', 'Drama'], status: 'ongoing', statusPt: 'Em Andamento' },
        { slug: 'recipe-for-love', title: 'Recipe for Love', thumbnail: '', genres: ['Romance', 'Comedy'], genresPt: ['Romance', 'Comédia'], status: 'ongoing', statusPt: 'Em Andamento' },
    ];
}
