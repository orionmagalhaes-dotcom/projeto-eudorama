// =============================================
// EuDorama - Drama Card Component
// =============================================

import { useState } from 'react';
import { Play, Heart, Star, Film } from 'lucide-react';
import { Drama } from '../types';

interface DramaCardProps {
    drama: Drama;
    onClick: () => void;
    onFavorite?: () => void;
    isFavorite?: boolean;
    showOverlay?: boolean;
}

// Gerar placeholder colorido baseado no título
const getPlaceholderColor = (title: string): string => {
    const colors = [
        'from-sky-400 to-blue-600',
        'from-pink-400 to-rose-600',
        'from-purple-400 to-indigo-600',
        'from-emerald-400 to-teal-600',
        'from-orange-400 to-red-600',
        'from-cyan-400 to-blue-600',
        'from-fuchsia-400 to-purple-600',
    ];
    const index = title.length % colors.length;
    return colors[index];
};

export const DramaCard: React.FC<DramaCardProps> = ({
    drama,
    onClick,
    onFavorite,
    isFavorite = false,
    showOverlay = true
}) => {
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);

    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onFavorite?.();
    };

    const placeholderGradient = getPlaceholderColor(drama.title);

    return (
        <div className="drama-card" onClick={onClick}>
            {/* Image ou Placeholder */}
            {!imageError && drama.thumbnail ? (
                <img
                    src={drama.thumbnail}
                    alt={drama.title}
                    className={`drama-card-image ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
                    loading="lazy"
                    onLoad={() => setImageLoading(false)}
                    onError={() => {
                        setImageError(true);
                        setImageLoading(false);
                    }}
                    style={{ transition: 'opacity 0.3s ease' }}
                />
            ) : null}

            {/* Placeholder visual */}
            {(imageError || !drama.thumbnail || imageLoading) && (
                <div
                    className={`drama-card-image-placeholder bg-gradient-to-br ${placeholderGradient}`}
                    style={{
                        aspectRatio: '2/3',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem'
                    }}
                >
                    <Film size={48} className="text-white/60 mb-2" />
                    <span className="text-white/80 text-xs font-medium text-center line-clamp-2">
                        {drama.title}
                    </span>
                </div>
            )}

            {/* Status badge */}
            <div className="absolute top-2 left-2">
                <span className={`drama-card-status ${drama.status}`}>
                    {drama.statusPt || (drama.status === 'ongoing' ? 'Em Andamento' : 'Finalizado')}
                </span>
            </div>

            {/* Favorite button */}
            {onFavorite && (
                <button
                    onClick={handleFavoriteClick}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-md transition-transform"
                    style={{
                        color: isFavorite ? '#ec4899' : '#94a3b8',
                        transform: isFavorite ? 'scale(1.1)' : 'scale(1)'
                    }}
                >
                    <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                </button>
            )}

            {/* Hover overlay */}
            {showOverlay && (
                <div className="drama-card-overlay">
                    <div className="w-full">
                        <button className="btn btn-primary w-full py-2 text-sm">
                            <Play size={16} fill="currentColor" />
                            Assistir
                        </button>
                    </div>
                </div>
            )}

            {/* Info */}
            <div className="drama-card-info">
                <h3 className="drama-card-title">{drama.title}</h3>
                <div className="drama-card-meta">
                    {drama.rating && (
                        <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: '#f59e0b' }}>
                            <Star size={12} fill="currentColor" />
                            {drama.rating.toFixed(1)}
                        </span>
                    )}
                    {drama.genresPt && drama.genresPt.length > 0 && (
                        <span className="text-xs text-gray-500">
                            {drama.genresPt.slice(0, 2).join(', ')}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DramaCard;
