// =============================================
// EuDorama - Favorites Page Component
// =============================================

import React from 'react';
import { Heart, Trash2 } from 'lucide-react';
import { Drama } from '../types';
import DramaCard from './DramaCard';

interface FavoritesPageProps {
    favorites: Drama[];
    onSelectDrama: (slug: string) => void;
    onRemoveFavorite: (drama: Drama) => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({
    favorites,
    onSelectDrama,
    onRemoveFavorite
}) => {
    return (
        <div className="container py-4 animate-fade-in">
            <div className="section-header mb-6">
                <h1 className="section-title">
                    <Heart size={20} className="text-pink-500" fill="currentColor" />
                    Meus Favoritos
                </h1>
                {favorites.length > 0 && (
                    <span className="text-sm text-gray-500">
                        {favorites.length} dorama(s)
                    </span>
                )}
            </div>

            {favorites.length === 0 ? (
                <div className="text-center py-16">
                    <Heart size={64} className="mx-auto text-gray-200 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">
                        Nenhum favorito ainda
                    </h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                        Quando você adicionar doramas aos favoritos, eles aparecerão aqui para fácil acesso.
                    </p>
                </div>
            ) : (
                <div className="drama-grid">
                    {favorites.map((drama) => (
                        <DramaCard
                            key={drama.slug}
                            drama={drama}
                            onClick={() => onSelectDrama(drama.slug)}
                            onFavorite={() => onRemoveFavorite(drama)}
                            isFavorite={true}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default FavoritesPage;
