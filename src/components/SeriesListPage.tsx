// =============================================
// EuDorama - Series List Page Component
// =============================================

import React, { useEffect, useState } from 'react';
import { List, RefreshCw, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { Drama } from '../types';
import { fetchSeriesList } from '../services/kissasianService';
import DramaCard from './DramaCard';

interface SeriesListPageProps {
    onSelectDrama: (slug: string) => void;
    favorites: string[];
    onToggleFavorite: (drama: Drama) => void;
}

export const SeriesListPage: React.FC<SeriesListPageProps> = ({ onSelectDrama, favorites, onToggleFavorite }) => {
    const [dramas, setDramas] = useState<Drama[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState<'all' | 'ongoing' | 'completed'>('all');

    const loadData = async (pageNum: number) => {
        setLoading(true);
        try {
            const data = await fetchSeriesList(pageNum);
            setDramas(data);
        } catch (err) {
            console.error('Erro ao carregar séries:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData(page);
    }, [page]);

    const filteredDramas = dramas.filter(d => {
        if (filter === 'all') return true;
        return d.status === filter;
    });

    return (
        <div className="container py-4 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h1 className="section-title">
                    <List size={20} className="text-pink-500" />
                    Lista de Séries
                </h1>

                {/* Filters */}
                <div className="flex items-center gap-2">
                    <Filter size={16} className="text-gray-400" />
                    <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                        {[
                            { id: 'all', label: 'Todas' },
                            { id: 'ongoing', label: 'Em Andamento' },
                            { id: 'completed', label: 'Finalizadas' },
                        ].map((f) => (
                            <button
                                key={f.id}
                                onClick={() => setFilter(f.id as typeof filter)}
                                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${filter === f.id
                                        ? 'bg-white shadow text-pink-600'
                                        : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="loading min-h-[400px]">
                    <div className="spinner" />
                    <p>Carregando séries...</p>
                </div>
            ) : filteredDramas.length > 0 ? (
                <>
                    <div className="drama-grid">
                        {filteredDramas.map((drama) => (
                            <DramaCard
                                key={drama.slug}
                                drama={drama}
                                onClick={() => onSelectDrama(drama.slug)}
                                onFavorite={() => onToggleFavorite(drama)}
                                isFavorite={favorites.includes(drama.slug)}
                            />
                        ))}
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-center gap-4 mt-8">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="btn btn-secondary"
                        >
                            <ChevronLeft size={18} />
                            Anterior
                        </button>
                        <span className="text-sm font-medium text-gray-600">
                            Página {page}
                        </span>
                        <button
                            onClick={() => setPage(p => p + 1)}
                            disabled={dramas.length === 0}
                            className="btn btn-secondary"
                        >
                            Próxima
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </>
            ) : (
                <div className="loading min-h-[400px]">
                    <p className="text-gray-500">Nenhuma série encontrada</p>
                    <button onClick={() => loadData(page)} className="btn btn-secondary mt-4">
                        <RefreshCw size={16} />
                        Recarregar
                    </button>
                </div>
            )}
        </div>
    );
};

export default SeriesListPage;
