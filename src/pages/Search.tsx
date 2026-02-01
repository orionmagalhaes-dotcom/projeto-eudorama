import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import axios from 'axios';

interface SearchResult {
    title: string;
    image: string;
    id: string;
    type: string;
}

const Search = () => {
    const location = useLocation();
    const query = new URLSearchParams(location.search).get('q');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchResults = async () => {
            if (!query) return;
            setLoading(true);
            try {
                const res = await axios.get(`/api/dramas/search?q=${query}`);
                setResults(res.data);
            } catch (err) {
                console.error("Search failed", err);
            } finally {
                setLoading(false);
            }
        };
        fetchResults();
    }, [query]);

    return (
        <div className="py-8">
            <h1 className="text-2xl font-bold text-white mb-6">Resultados para: "{query}"</h1>

            {loading ? (
                <div className="text-center text-white">Buscando...</div>
            ) : results.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {results.map((item, i) => (
                        <Link key={i} to={`/series/${item.id}`} className="group relative bg-background-paper rounded-xl overflow-hidden block">
                            <img
                                src={item.image}
                                alt={item.title}
                                className="w-full aspect-[2/3] object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end p-3">
                                <h3 className="text-white font-bold text-sm line-clamp-2">{item.title}</h3>
                                <span className="text-xs text-gray-400 mt-1 uppercase">{item.type}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="text-white text-center text-gray-400">Nenhum resultado encontrado.</div>
            )}
        </div>
    );
};

export default Search;
