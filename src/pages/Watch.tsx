import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import Player from 'video.js/dist/types/player';

const Watch = () => {
    const { id, '*': splat } = useParams<{ id: string, '*': string }>();
    const fullId = splat ? `${id}/${splat}` : id; // Reconstruct the full ID (e.g. pousando-no-amor/temporada-1/episodio-01)

    // Actually, react-router v6 wildcards handling might be tricky.
    // If route is /watch/:id, and we pass foo/bar/baz, id might only capture 'foo'.
    // We should probably rely on correct routing or encode the ID.
    // However, since we defined our structure as `watch/:id` where ID might be complex, let's fix the route in App.tsx to catch all or use *
    // For now assuming we pass the full path ID.

    const videoNode = useRef<HTMLVideoElement>(null);
    const player = useRef<Player | null>(null);
    const [streamUrl, setStreamUrl] = useState<string | null>(null);
    const [embedUrl, setEmbedUrl] = useState<string | null>(null);
    const [externalUrl, setExternalUrl] = useState<string | null>(null);

    useEffect(() => {
        const fetchStream = async () => {
            try {
                const path = window.location.pathname.replace('/watch/', '');
                const res = await axios.get(`/api/dramas/watch/${path}`);

                if (res.data) {
                    if (res.data.streamUrl) {
                        setStreamUrl(res.data.streamUrl);
                    } else if (res.data.embedUrl) {
                        setEmbedUrl(res.data.embedUrl);
                    } else if (res.data.externalUrl) {
                        setExternalUrl(res.data.externalUrl);
                    }
                }
            } catch (err) {
                console.error("Error fetching stream", err);
            }
        };
        fetchStream();
    }, [fullId]);

    // ... useEffect for videojs ...

    return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center">
            <div className="w-full max-w-5xl aspect-video bg-black relative">
                {streamUrl ? (
                    <div data-vjs-player className="w-full h-full">
                        <video ref={videoNode} className="video-js vjs-big-play-centered vjs-theme-sea w-full h-full" />
                    </div>
                ) : embedUrl ? (
                    <iframe
                        src={embedUrl}
                        className="w-full h-full border-0"
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                ) : (
                    <div className="text-white text-center flex flex-col items-center justify-center h-full p-8">
                        <div className="mb-6">
                            <p className="text-xl mb-2 font-semibold">Player indisponível aqui</p>
                            <p className="text-sm text-gray-400">Não conseguimos carregar o vídeo diretamente.</p>
                        </div>
                        {
                            externalUrl && (
                                <a
                                    href={externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded font-bold transition-colors flex items-center gap-2"
                                >
                                    Assistir no site original
                                </a>
                            )
                        }
                        {!externalUrl && <p>Carregando...</p>}
                    </div >
                )}
            </div >
            <button onClick={() => window.history.back()} className="mt-8 text-white hover:text-primary underline">
                Voltar para o episódio
            </button>
        </div >
    );
};

export default Watch;
