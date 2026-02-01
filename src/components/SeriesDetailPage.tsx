// =============================================
// EuDorama - Series Detail Page Component
// =============================================

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Play, Heart, Share2, Star, Calendar, Globe, User, Film, Tv, RefreshCw, AlertCircle } from 'lucide-react';
import { Drama } from '../types';
import { fetchSeriesDetail } from '../services/kissasianService';

interface SeriesDetailPageProps {
    slug: string;
    onBack: () => void;
    onPlayEpisode: (episodeSlug: string) => void;
    isFavorite: boolean;
    onToggleFavorite: (drama: Drama) => void;
}

export const SeriesDetailPage: React.FC<SeriesDetailPageProps> = ({
    slug,
    onBack,
    onPlayEpisode,
    isFavorite,
    onToggleFavorite
}) => {
    const [drama, setDrama] = useState<Drama | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadData = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await fetchSeriesDetail(slug);
            if (data) {
                setDrama(data);
            } else {
                setError('Série não encontrada');
            }
        } catch (err) {
            setError('Erro ao carregar detalhes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [slug]);

    const handleShare = async () => {
        if (navigator.share && drama) {
            try {
                await navigator.share({
                    title: drama.title,
                    text: `Assista ${drama.title} no EuDorama!`,
                    url: window.location.href
                });
            } catch (err) {
                // User cancelled
            }
        }
    };

    if (loading) {
        return (
            <div className="loading min-h-[400px]">
                <div className="spinner" />
                <p>Carregando detalhes...</p>
            </div>
        );
    }

    if (error || !drama) {
        return (
            <div className="container py-8">
                <button onClick={onBack} className="btn btn-ghost mb-4">
                    <ArrowLeft size={18} />
                    Voltar
                </button>
                <div className="loading min-h-[300px]">
                    <AlertCircle size={48} className="text-red-400" />
                    <p className="text-red-500">{error || 'Série não encontrada'}</p>
                    <button onClick={loadData} className="btn btn-primary mt-4">
                        <RefreshCw size={16} />
                        Tentar novamente
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            {/* Hero */}
            <div className="relative h-64 md:h-80 lg:h-96">
                <img
                    src={drama.thumbnail}
                    alt={drama.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />

                {/* Back button */}
                <button
                    onClick={onBack}
                    className="absolute top-4 left-4 btn btn-ghost bg-white/20 text-white hover:bg-white/30"
                >
                    <ArrowLeft size={18} />
                    Voltar
                </button>
            </div>

            <div className="container -mt-32 relative z-10 pb-8">
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Poster */}
                    <div className="flex-shrink-0">
                        <img
                            src={drama.thumbnail}
                            alt={drama.title}
                            className="w-40 md:w-48 lg:w-56 rounded-xl shadow-2xl mx-auto lg:mx-0"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect fill="%23e0f2fe" width="200" height="300"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%230ea5e9" font-size="14">EuDorama</text></svg>';
                            }}
                        />
                    </div>

                    {/* Info */}
                    <div className="flex-1 text-center lg:text-left">
                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-3">
                            <span className={`drama-card-status ${drama.status}`}>
                                {drama.statusPt || (drama.status === 'ongoing' ? 'Em Andamento' : 'Finalizado')}
                            </span>
                            {drama.rating && (
                                <span className="badge badge-warning flex items-center gap-1">
                                    <Star size={12} fill="currentColor" />
                                    {drama.rating.toFixed(1)}
                                </span>
                            )}
                        </div>

                        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4">
                            {drama.title}
                        </h1>

                        {/* Meta info */}
                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-sm text-white/80 mb-6">
                            {drama.countryPt && (
                                <span className="flex items-center gap-1">
                                    <Globe size={14} />
                                    {drama.countryPt}
                                </span>
                            )}
                            {drama.year && (
                                <span className="flex items-center gap-1">
                                    <Calendar size={14} />
                                    {drama.year}
                                </span>
                            )}
                            {drama.episodes && (
                                <span className="flex items-center gap-1">
                                    <Tv size={14} />
                                    {drama.episodes.length} episódios
                                </span>
                            )}
                            {drama.network && (
                                <span className="flex items-center gap-1">
                                    <Film size={14} />
                                    {drama.network}
                                </span>
                            )}
                        </div>

                        {/* Genres */}
                        {drama.genresPt && drama.genresPt.length > 0 && (
                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-6">
                                {drama.genresPt.map((genre, i) => (
                                    <span key={i} className="badge badge-primary">
                                        {genre}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-8">
                            {drama.episodes && drama.episodes.length > 0 && (
                                <button
                                    onClick={() => onPlayEpisode(drama.episodes![0].slug)}
                                    className="btn btn-primary py-3 px-6"
                                >
                                    <Play size={18} fill="currentColor" />
                                    Assistir Episódio 1
                                </button>
                            )}
                            <button
                                onClick={() => onToggleFavorite(drama)}
                                className={`btn ${isFavorite ? 'btn-secondary' : 'btn-ghost bg-white/20 text-white'}`}
                            >
                                <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
                                {isFavorite ? 'Favoritado' : 'Favoritar'}
                            </button>
                            <button onClick={handleShare} className="btn btn-ghost bg-white/20 text-white">
                                <Share2 size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Synopsis */}
                {drama.synopsis && (
                    <div className="card p-6 mb-6">
                        <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                            <span className="w-1 h-5 bg-gradient-to-b from-sky-500 to-pink-500 rounded-full" />
                            Sinopse
                        </h2>
                        <p className="text-gray-600 leading-relaxed">
                            {drama.synopsisPt || drama.synopsis}
                        </p>
                    </div>
                )}

                {/* Cast */}
                {drama.cast && drama.cast.length > 0 && (
                    <div className="card p-6 mb-6">
                        <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                            <span className="w-1 h-5 bg-gradient-to-b from-sky-500 to-pink-500 rounded-full" />
                            Elenco
                        </h2>
                        <div className="flex flex-wrap gap-2">
                            {drama.cast.map((actor, i) => (
                                <span key={i} className="badge badge-secondary">
                                    <User size={12} />
                                    {actor}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Episodes */}
                {drama.episodes && drama.episodes.length > 0 && (
                    <div className="card p-6">
                        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <span className="w-1 h-5 bg-gradient-to-b from-sky-500 to-pink-500 rounded-full" />
                            Episódios ({drama.episodes.length})
                        </h2>
                        <div className="episode-list max-h-96 overflow-y-auto">
                            {drama.episodes.map((episode) => (
                                <button
                                    key={episode.slug}
                                    onClick={() => onPlayEpisode(episode.slug)}
                                    className="episode-item w-full"
                                >
                                    <div className="episode-number">
                                        {episode.number}
                                    </div>
                                    <div className="flex-1 text-left">
                                        <p className="font-medium text-gray-800">{episode.title}</p>
                                        {episode.date && (
                                            <p className="text-xs text-gray-500">{episode.date}</p>
                                        )}
                                    </div>
                                    <Play size={18} className="text-pink-500" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SeriesDetailPage;
