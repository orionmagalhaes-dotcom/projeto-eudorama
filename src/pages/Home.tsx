import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

interface Drama {
    title: string;
    image: string;
    rating?: string;
    year?: string;
    link?: string;
    id: string;
}

interface Episode {
    title: string;
    episode: string;
    image: string;
    link: string;
    id: string;
}

interface HomeData {
    featured: Drama[];
    recent: Episode[];
}

const Home = () => {
    const [data, setData] = useState<HomeData>({ featured: [], recent: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get('/api/dramas/home');
                setData(res.data);
            } catch (error) {
                console.error('Falha ao carregar dados', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return <div className="flex justify-center p-10"><div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div></div>;
    }

    return (
        <div className="space-y-8 py-6">
            <section>
                <h2 className="text-2xl font-bold mb-4 text-white">Em Destaque</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data.featured.map((drama, i) => (
                        <Link key={i} to={`/watch/${drama.id}`} className="block group relative aspect-video bg-background-paper rounded-xl border border-gray-800 overflow-hidden">
                            <img src={drama.image} alt={drama.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end p-4">
                                <h3 className="text-lg font-bold text-white">{drama.title}</h3>
                                <div className="flex items-center gap-2 text-sm text-gray-300">
                                    {drama.rating && <span className="text-yellow-400">★ {drama.rating}</span>}
                                    {drama.year && <span>{drama.year}</span>}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <section>
                <h2 className="text-xl font-semibold mb-4 text-white flex items-center gap-2">
                    <span className="w-1 h-6 bg-primary rounded-full"></span>
                    Episódios Recentes
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {data.recent.map((episode, i) => (
                        <Link key={i} to={`/watch/${episode.id}`} className="group relative">
                            <div className="aspect-[16/9] bg-background-paper rounded-lg overflow-hidden border border-gray-800 mb-2">
                                <img src={episode.image} alt={episode.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="bg-primary p-2 rounded-full text-white">▶</div>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-sm font-medium text-white line-clamp-1">{episode.title}</h3>
                                <p className="text-xs text-text-secondary">{episode.episode}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Home;
