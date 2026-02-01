import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Play } from 'lucide-react';

interface Episode {
    id: string; // full id including season/ep
    title: string;
}

interface DetailData {
    id: string;
    title: string;
    originalTitle?: string;
    background?: string;
    poster?: string;
    synopsis?: string;
    details?: Record<string, string>;
    episodes: Episode[];
}

const DoramaDetail = () => {
    const { id } = useParams<{ id: string }>();
    const [data, setData] = useState<DetailData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await axios.get(`/api/dramas/details/${id}`);
                setData(res.data);
            } catch (err) {
                console.error('Failed to load details');
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    if (loading) return <div className="p-10 text-center text-white">Carregando...</div>;
    if (!data) return <div className="p-10 text-center text-white">Dorama não encontrado.</div>;

    return (
        <div className="relative min-h-screen -mt-16"> {/* Negative margin to go behind header if needed, but here simple */}
            {/* Hero Section */}
            <div className="relative h-[60vh] w-full">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${data.background || data.poster})` }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent"></div>

                <div className="absolute bottom-0 left-0 w-full container mx-auto px-4 pb-12 flex flex-col md:flex-row items-end gap-8">
                    <img src={data.poster} alt={data.title} className="w-48 rounded-lg shadow-2xl border-2 border-gray-700 hidden md:block" />
                    <div className="flex-1 space-y-4">
                        <h1 className="text-4xl md:text-6xl font-bold text-white">{data.title}</h1>
                        {data.originalTitle && <p className="text-xl text-gray-300">{data.originalTitle}</p>}

                        <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                            {data.details && Object.entries(data.details).map(([k, v]) => (
                                <span key={k} className="bg-gray-800 px-3 py-1 rounded-full border border-gray-700">
                                    <strong className="text-secondary">{k}:</strong> {v}
                                </span>
                            ))}
                        </div>

                        <div className="flex gap-4 pt-4">
                            {data.episodes.length > 0 && (
                                <Link
                                    to={`/watch/${data.episodes[0].id}`}
                                    className="bg-primary hover:bg-primary-dark text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-colors"
                                >
                                    <Play className="fill-current" /> Assistir Agora
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold text-white mb-4">Sinopse</h2>
                        <p className="text-gray-300 leading-relaxed text-lg">{data.synopsis}</p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-white mb-4">Episódios</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {data.episodes.map((ep) => (
                                <Link
                                    key={ep.id}
                                    to={`/watch/${ep.id}`}
                                    className="flex items-center gap-4 bg-background-paper p-4 rounded-lg border border-gray-800 hover:border-primary transition-colors group"
                                >
                                    <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                        <Play className="h-4 w-4 fill-current" />
                                    </div>
                                    <span className="text-white font-medium">{ep.title}</span>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default DoramaDetail;
