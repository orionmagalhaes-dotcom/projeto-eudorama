// =============================================
// EuDorama - History Page Component
// =============================================

import React from 'react';
import { Clock, Play, Trash2, X } from 'lucide-react';
import { WatchHistoryItem } from '../types';

interface HistoryPageProps {
    history: WatchHistoryItem[];
    onPlayEpisode: (episodeSlug: string) => void;
    onClearHistory: () => void;
    onRemoveItem: (episodeSlug: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
    history,
    onPlayEpisode,
    onClearHistory,
    onRemoveItem
}) => {
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) return 'Hoje';
        if (days === 1) return 'Ontem';
        if (days < 7) return `${days} dias atrás`;

        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'short'
        });
    };

    // Group by date
    const groupedHistory = history.reduce((acc, item) => {
        const date = new Date(item.watchedAt).toDateString();
        if (!acc[date]) acc[date] = [];
        acc[date].push(item);
        return acc;
    }, {} as Record<string, WatchHistoryItem[]>);

    return (
        <div className="container py-4 animate-fade-in">
            <div className="section-header mb-6">
                <h1 className="section-title">
                    <Clock size={20} className="text-pink-500" />
                    Histórico
                </h1>
                {history.length > 0 && (
                    <button
                        onClick={() => {
                            if (confirm('Tem certeza que deseja limpar todo o histórico?')) {
                                onClearHistory();
                            }
                        }}
                        className="btn btn-ghost text-red-500 text-sm"
                    >
                        <Trash2 size={16} />
                        Limpar
                    </button>
                )}
            </div>

            {history.length === 0 ? (
                <div className="text-center py-16">
                    <Clock size={64} className="mx-auto text-gray-200 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">
                        Nenhum histórico
                    </h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                        Os episódios que você assistir aparecerão aqui.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(groupedHistory).map(([date, items]) => (
                        <div key={date}>
                            <h3 className="text-sm font-semibold text-gray-500 mb-3">
                                {formatDate(items[0].watchedAt)}
                            </h3>
                            <div className="space-y-2">
                                {items.map((item, i) => (
                                    <div
                                        key={`${item.episodeSlug}-${i}`}
                                        className="card p-4 flex items-center gap-4 group"
                                    >
                                        <button
                                            onClick={() => onPlayEpisode(item.episodeSlug)}
                                            className="flex-1 flex items-center gap-4 text-left"
                                        >
                                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-sky-400 to-pink-400 flex items-center justify-center text-white">
                                                <Play size={20} fill="currentColor" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-gray-800 truncate">
                                                    {item.seriesTitle}
                                                </p>
                                                <p className="text-sm text-gray-500 truncate">
                                                    {item.episodeTitle}
                                                </p>
                                            </div>
                                        </button>

                                        <button
                                            onClick={() => onRemoveItem(item.episodeSlug)}
                                            className="btn btn-icon btn-ghost text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HistoryPage;
