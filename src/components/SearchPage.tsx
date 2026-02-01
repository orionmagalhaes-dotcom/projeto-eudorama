// =============================================
// EuDorama - Search Page Component
// =============================================

import React, { useEffect, useState } from 'react';
import { Search, X, RefreshCw } from 'lucide-react';
import { Drama } from '../types';
import { searchDramas } from '../services/kissasianService';
import DramaCard from './DramaCard';

interface SearchPageProps {
    initialQuery: string;
    onSelectDrama: (slug: string) => void;
    favorites: string[];
    onToggleFavorite: (drama: Drama) => void;
    onClearSearch: () => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({
    initialQuery,
    onSelectDrama,
    favorites,
    onToggleFavorite,
    onClearSearch
}) => {
    const [query, setQuery] = useState(initialQuery);
    const [results, setResults] = useState<Drama[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const performSearch = async (searchQuery: string) => {
        if (!searchQuery.trim()) return;

        setLoading(true);
        setSearched(true);
        try {
            const data = await searchDramas(searchQuery);
            setResults(data);
        } catch (err) {
            console.error('Erro na busca:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (initialQuery) {
            setQuery(initialQuery);
            performSearch(initialQuery);
        }
    }, [initialQuery]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        performSearch(query);
    };

    return (
        <div className="container py-4 animate-fade-in">
            {/* Search form */}
            <form onSubmit={handleSubmit} className="mb-8">
                <div className="relative max-w-2xl mx-auto">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        className="input w-full pl-12 pr-12 py-4 text-lg"
                        placeholder="Buscar doramas, filmes, atores..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        autoFocus
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('');
                                setResults([]);
                                setSearched(false);
                                onClearSearch();
                            }}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>
            </form>

            {/* Results */}
            {loading ? (
                <div className="loading min-h-[300px]">
                    <div className="spinner" />
                    <p>Buscando...</p>
                </div>
            ) : searched ? (
                <>
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold text-gray-700">
                            {results.length > 0
                                ? `${results.length} resultado(s) para "${query}"`
                                : `Nenhum resultado para "${query}"`
                            }
                        </h2>
                    </div>

                    {results.length > 0 ? (
                        <div className="drama-grid">
                            {results.map((drama) => (
                                <DramaCard
                                    key={drama.slug}
                                    drama={drama}
                                    onClick={() => onSelectDrama(drama.slug)}
                                    onFavorite={() => onToggleFavorite(drama)}
                                    isFavorite={favorites.includes(drama.slug)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-500 mb-4">
                                Tente buscar por outros termos ou verificar a ortografia.
                            </p>
                            <button
                                onClick={() => {
                                    setQuery('');
                                    setSearched(false);
                                }}
                                className="btn btn-secondary"
                            >
                                <RefreshCw size={16} />
                                Nova busca
                            </button>
                        </div>
                    )}
                </>
            ) : (
                <div className="text-center py-12">
                    <Search size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500">
                        Digite algo para buscar doramas, filmes ou atores
                    </p>
                </div>
            )}
        </div>
    );
};

export default SearchPage;
