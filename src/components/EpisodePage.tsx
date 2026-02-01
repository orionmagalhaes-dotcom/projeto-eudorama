// =============================================
// EuDorama - Episode Player Page Component
// =============================================

import { useEffect, useState } from 'react';
import { ArrowLeft, SkipBack, SkipForward, List, AlertCircle, RefreshCw, Play, Monitor, Volume2 } from 'lucide-react';
import { fetchEpisode, fetchSeriesDetail, VideoServer } from '../services/kissasianService';
import { Drama, Episode } from '../types';

interface EpisodePageProps {
    slug: string;
    onBack: () => void;
    onSelectEpisode: (episodeSlug: string) => void;
    onAddToHistory: (seriesSlug: string, seriesTitle: string, episodeSlug: string, episodeTitle: string) => void;
}

export const EpisodePage: React.FC<EpisodePageProps> = ({
    slug,
    onBack,
    onSelectEpisode,
    onAddToHistory
}) => {
    const [iframeUrl, setIframeUrl] = useState('');
    const [videoUrl, setVideoUrl] = useState('');
    const [servers, setServers] = useState<VideoServer[]>([]);
    const [selectedServer, setSelectedServer] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showEpisodes, setShowEpisodes] = useState(false);
    const [showServers, setShowServers] = useState(false);
    const [seriesInfo, setSeriesInfo] = useState<Drama | null>(null);
    const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
    const [externalUrl, setExternalUrl] = useState('');

    const loadData = async () => {
        setLoading(true);
        setError('');

        try {
            const playerData = await fetchEpisode(slug);

            if (playerData) {
                setIframeUrl(playerData.iframeUrl);
                setVideoUrl(playerData.videoUrl);
                setServers(playerData.servers || []);
                setExternalUrl(playerData.externalUrl);
            }

            const seriesSlugMatch = slug.match(/^(.+?)-episode-\d+/);
            if (seriesSlugMatch) {
                const seriesSlug = seriesSlugMatch[1];
                const series = await fetchSeriesDetail(seriesSlug);
                if (series) {
                    setSeriesInfo(series);

                    const epNum = slug.match(/-episode-(\d+)/)?.[1];
                    if (epNum && series.episodes) {
                        const ep = series.episodes.find(e => e.number === parseInt(epNum));
                        setCurrentEpisode(ep || null);

                        if (ep) {
                            onAddToHistory(seriesSlug, series.title, slug, ep.title);
                        }
                    }
                }
            }

        } catch (err) {
            setError('Erro ao carregar episódio');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [slug]);

    const getAdjacentEpisodes = () => {
        if (!seriesInfo?.episodes || !currentEpisode) return { prev: null, next: null };

        const currentIndex = seriesInfo.episodes.findIndex(e => e.number === currentEpisode.number);
        return {
            prev: currentIndex > 0 ? seriesInfo.episodes[currentIndex - 1] : null,
            next: currentIndex < seriesInfo.episodes.length - 1 ? seriesInfo.episodes[currentIndex + 1] : null
        };
    };

    const { prev, next } = getAdjacentEpisodes();

    const getCurrentPlayerUrl = () => {
        if (servers.length > 0 && servers[selectedServer]?.embedUrl) {
            return servers[selectedServer].embedUrl;
        }
        return iframeUrl;
    };

    const handleServerClick = (server: VideoServer, index: number) => {
        if (server.embedUrl) {
            setSelectedServer(index);
            setShowServers(false);
        } else if (server.downloadUrl) {
            // Abrir no próprio iframe ao invés de nova aba
            setIframeUrl(server.downloadUrl);
            setSelectedServer(-1);
            setShowServers(false);
        }
    };

    if (loading) {
        return (
            <div className="loading min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
                <div className="spinner" />
                <p className="text-white">Carregando episódio...</p>
            </div>
        );
    }

    const playerUrl = getCurrentPlayerUrl();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
            {/* Header */}
            <div className="bg-gradient-to-b from-black/80 to-transparent sticky top-0 z-20">
                <div className="container py-3">
                    <div className="flex items-center justify-between">
                        <button onClick={onBack} className="btn btn-ghost text-white text-sm">
                            <ArrowLeft size={18} />
                            <span className="hidden sm:inline">Voltar</span>
                        </button>

                        <div className="text-center flex-1 px-2">
                            {seriesInfo && (
                                <>
                                    <h2 className="text-white font-semibold text-sm truncate max-w-[200px] sm:max-w-md mx-auto">
                                        {seriesInfo.title}
                                    </h2>
                                    {currentEpisode && (
                                        <p className="text-white/70 text-xs">
                                            Episódio {currentEpisode.number}
                                        </p>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="flex gap-1">
                            {servers.length > 1 && (
                                <button
                                    onClick={() => setShowServers(!showServers)}
                                    className="btn btn-ghost text-white text-sm p-2"
                                >
                                    <Monitor size={18} />
                                </button>
                            )}

                            <button
                                onClick={() => setShowEpisodes(!showEpisodes)}
                                className="btn btn-ghost text-white text-sm p-2"
                            >
                                <List size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Player Area */}
            <div className="px-2 sm:px-4">
                {error ? (
                    <div className="flex flex-col items-center justify-center min-h-[50vh] text-white">
                        <AlertCircle size={48} className="text-red-400 mb-4" />
                        <p className="text-red-400 mb-4">{error}</p>
                        <button onClick={loadData} className="btn btn-primary">
                            <RefreshCw size={16} />
                            Tentar novamente
                        </button>
                    </div>
                ) : playerUrl ? (
                    <div className="max-w-5xl mx-auto">
                        <div className="player-container rounded-lg overflow-hidden shadow-2xl">
                            <iframe
                                src={playerUrl}
                                allowFullScreen
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                                className="w-full h-full border-0"
                                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
                            />
                        </div>
                    </div>
                ) : videoUrl ? (
                    <div className="max-w-5xl mx-auto">
                        <div className="player-container rounded-lg overflow-hidden shadow-2xl">
                            <video controls autoPlay className="w-full h-full">
                                <source src={videoUrl} type="video/mp4" />
                            </video>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-2xl mx-auto py-8">
                        <div className="card p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-pink-400 flex items-center justify-center">
                                    <Volume2 className="text-white" size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">Selecione um Servidor</h3>
                                    <p className="text-gray-500 text-sm">Escolha a fonte de vídeo</p>
                                </div>
                            </div>

                            {servers.length > 0 ? (
                                <div className="space-y-2">
                                    {servers.map((server, index) => (
                                        <button
                                            key={index}
                                            onClick={() => handleServerClick(server, index)}
                                            className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gradient-to-r hover:from-sky-50 hover:to-pink-50 transition-all group"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-400 to-pink-400 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                                                    <Play size={18} fill="currentColor" />
                                                </div>
                                                <div className="text-left">
                                                    <p className="font-semibold">{server.name}</p>
                                                    <p className="text-xs text-gray-500">{server.quality}</p>
                                                </div>
                                            </div>
                                            <span className="text-pink-500 font-medium text-sm">Assistir →</span>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <AlertCircle size={48} className="mx-auto text-yellow-400 mb-4" />
                                    <p className="text-gray-600 mb-4">
                                        Nenhum servidor disponível no momento.
                                    </p>
                                    <button onClick={loadData} className="btn btn-primary">
                                        <RefreshCw size={16} />
                                        Recarregar
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Episode Navigation */}
            <div className="container py-4">
                <div className="flex items-center justify-center gap-3 max-w-md mx-auto">
                    <button
                        onClick={() => prev && onSelectEpisode(prev.slug)}
                        disabled={!prev}
                        className="btn btn-secondary flex-1 py-3"
                    >
                        <SkipBack size={18} />
                        <span className="text-sm">Anterior</span>
                    </button>

                    <button
                        onClick={() => next && onSelectEpisode(next.slug)}
                        disabled={!next}
                        className="btn btn-primary flex-1 py-3"
                    >
                        <span className="text-sm">Próximo</span>
                        <SkipForward size={18} />
                    </button>
                </div>
            </div>

            {/* Server selector modal */}
            {showServers && servers.length > 0 && (
                <>
                    <div
                        className="fixed inset-0 bg-black/60 z-30 backdrop-blur-sm"
                        onClick={() => setShowServers(false)}
                    />
                    <div className="fixed bottom-0 left-0 right-0 bg-white z-40 rounded-t-3xl shadow-2xl max-h-[70vh] overflow-y-auto animate-slide-up safe-area-bottom">
                        <div className="p-4 border-b sticky top-0 bg-white z-10">
                            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-3" />
                            <h3 className="font-bold text-lg text-center">Servidores de Vídeo</h3>
                        </div>
                        <div className="p-4 space-y-2 pb-8">
                            {servers.map((server, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleServerClick(server, index)}
                                    className={`w-full flex items-center justify-between p-4 rounded-xl transition-all ${selectedServer === index
                                            ? 'bg-gradient-to-r from-sky-100 to-pink-100 border-2 border-pink-400'
                                            : 'bg-gray-50 hover:bg-gray-100'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Monitor size={18} className={selectedServer === index ? 'text-pink-500' : 'text-gray-400'} />
                                        <div className="text-left">
                                            <p className="font-medium">{server.name}</p>
                                            <p className="text-xs text-gray-500">{server.quality}</p>
                                        </div>
                                    </div>
                                    <Play size={16} className="text-pink-500" />
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}

            {/* Episode list modal */}
            {showEpisodes && seriesInfo?.episodes && (
                <>
                    <div
                        className="fixed inset-0 bg-black/60 z-30 backdrop-blur-sm"
                        onClick={() => setShowEpisodes(false)}
                    />
                    <div className="fixed bottom-0 left-0 right-0 bg-white z-40 rounded-t-3xl shadow-2xl max-h-[70vh] overflow-y-auto animate-slide-up safe-area-bottom">
                        <div className="p-4 border-b sticky top-0 bg-white z-10">
                            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-3" />
                            <h3 className="font-bold text-lg text-center">Episódios</h3>
                        </div>
                        <div className="p-4 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 pb-8">
                            {seriesInfo.episodes.map((ep) => (
                                <button
                                    key={ep.slug}
                                    onClick={() => {
                                        onSelectEpisode(ep.slug);
                                        setShowEpisodes(false);
                                    }}
                                    className={`aspect-square flex items-center justify-center rounded-xl font-bold text-lg transition-all ${ep.slug === slug
                                            ? 'bg-gradient-to-br from-sky-400 to-pink-400 text-white shadow-lg scale-105'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {ep.number}
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default EpisodePage;
