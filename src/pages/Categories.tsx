import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const genres = [
    { id: 'acao', name: 'Ação' },
    { id: 'aventura', name: 'Aventura' },
    { id: 'comedia', name: 'Comédia' },
    { id: 'drama', name: 'Drama' },
    { id: 'fantasia', name: 'Fantasia' },
    { id: 'romance', name: 'Romance' },
    { id: 'suspense', name: 'Suspense' },
    { id: 'terror', name: 'Terror' },
];

const Categories = () => {
    const [selectedGenre, setSelectedGenre] = useState('romance');
    const [dramas, setDramas] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchByGenre = async () => {
            setLoading(true);
            try {
                // In a real app we would have a genre endpoint. 
                // For now we search by genre name which might work with our search implementation
                const res = await axios.get(`/api/dramas/search?q=${selectedGenre}`);
                setDramas(res.data);
            } catch (err) {
                console.error("Failed to fetch genres");
            } finally {
                setLoading(false);
            }
        };
        fetchByGenre();
    }, [selectedGenre]);

    return (
        <div className="py-8">
            <h1 className="text-3xl font-bold text-white mb-8">Categorias</h1>

            <div className="flex flex-wrap gap-3 mb-8">
                {genres.map(g => (
                    <button
                        key={g.id}
                        onClick={() => setSelectedGenre(g.id)}
                        className={`px-4 py-2 rounded-full border transition-colors ${selectedGenre === g.id
                                ? 'bg-primary border-primary text-white'
                                : 'bg-transparent border-gray-700 text-gray-400 hover:border-gray-500'
                            }`}
                    >
                        {g.name}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="text-white text-center">Carregando...</div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {dramas.map((item, i) => (
                        <Link key={i} to={`/series/${item.id}`} className="group relative bg-background-paper rounded-xl overflow-hidden block">
                            <img
                                src={item.image}
                                alt={item.title}
                                className="w-full aspect-[2/3] object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end p-3">
                                <h3 className="text-white font-bold text-sm line-clamp-2">{item.title}</h3>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Categories;
