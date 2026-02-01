// =============================================
// EuDorama - Home Page Component
// =============================================

import React, { useEffect, useState } from 'react';
import { Flame, Clock, Star, TrendingUp, Film, Play, RefreshCw } from 'lucide-react';
import { Drama, HomePageData } from '../types';
import { fetchHomePage } from '../services/kissasianService';
import DramaCard from './DramaCard';

interface HomePageProps {
    onSelectDrama: (slug: string) => void;
    favorites: string[];
    onToggleFavorite: (drama: Drama) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onSelectDrama, favorites, onToggleFavorite }) => {
    const [data, setData] = useState<HomePageData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadData = async () => {
        setLoading(true);
        setError('');
        try {
            const homeData = await fetchHomePage();
            setData(homeData);
        } catch (err) {
            setError('Erro ao carregar conteúdo');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    if (loading) {
        return (
            <div className="loading min-h-[400px]">
                <div className="spinner" />
                <p>Carregando conteúdo...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="loading min-h-[400px]">
                <p className="text-red-500">{error}</p>
                <button onClick={loadData} className="btn btn-primary mt-4">
                    <RefreshCw size={16} />
                    Tentar novamente
                </button>
            </div>
        );
    }

    const sections = [
        { id: 'featured', title: 'Destaques', icon: Star, data: data?.featured },
        { id: 'hot', title: 'Séries Quentes', icon: Flame, data: data?.hotSeries },
        { id: 'latest', title: 'Últimos Lançamentos', icon: Clock, data: data?.latestReleases },
        { id: 'popular', title: 'Populares', icon: TrendingUp, data: data?.popular },
        { id: 'movies', title: 'Filmes', icon: Film, data: data?.movies },
    ].filter(s => s.data && s.data.length > 0);

    return (
        <div className="container py-4 animate-fade-in">
            {/* Hero Banner */}
            {data?.featured && data.featured.length > 0 && (
                <div className="mb-8">
                    <div
                        className="relative rounded-2xl overflow-hidden h-64 md:h-80 lg:h-96 cursor-pointer group"
                        onClick={() => onSelectDrama(data.featured[0].slug)}
                    >
                        <img
                            src={data.featured[0].thumbnail}
                            alt={data.featured[0].title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                            }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                            <div className="max-w-2xl">
                                <span className={`drama-card-status ${data.featured[0].status} mb-3 inline-block`}>
                                    {data.featured[0].statusPt || 'Em Destaque'}
                                </span>
                                <h2 className="text-2xl md:text-4xl font-bold text-white mb-2">
                                    {data.featured[0].title}
                                </h2>
                                {data.featured[0].genresPt && (
                                    <p className="text-white/80 text-sm md:text-base mb-4">
                                        {data.featured[0].genresPt.slice(0, 3).join(' • ')}
                                    </p>
                                )}
                                <button className="btn btn-primary">
                                    <Play size={18} fill="currentColor" />
                                    Assistir Agora
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Content Sections */}
            {sections.map((section) => (
                <section key={section.id} className="section">
                    <div className="section-header">
                        <h2 className="section-title">
                            <section.icon size={20} className="text-pink-500" />
                            {section.title}
                        </h2>
                    </div>
                    <div className="drama-grid">
                        {section.data?.map((drama) => (
                            <DramaCard
                                key={drama.slug}
                                drama={drama}
                                onClick={() => onSelectDrama(drama.slug)}
                                onFavorite={() => onToggleFavorite(drama)}
                                isFavorite={favorites.includes(drama.slug)}
                            />
                        ))}
                    </div>
                </section>
            ))}

            {sections.length === 0 && (
                <div className="loading min-h-[400px]">
                    <p className="text-gray-500">Nenhum conteúdo disponível no momento</p>
                    <button onClick={loadData} className="btn btn-secondary mt-4">
                        <RefreshCw size={16} />
                        Atualizar
                    </button>
                </div>
            )}
        </div>
    );
};

export default HomePage;
