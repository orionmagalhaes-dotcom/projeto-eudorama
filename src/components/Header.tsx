import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, LogOut, User } from 'lucide-react';

const Header = () => {
    const { user, logout } = useAuth();

    return (
        <header className="sticky top-0 z-50 w-full border-b border-gray-800 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link to="/" className="flex items-center space-x-2">
                    <span className="text-2xl font-bold bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
                        EuDorama
                    </span>
                </Link>

                <div className="flex-1 max-w-md mx-6 hidden md:block">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-text-muted" />
                        <input
                            type="search"
                            placeholder="Buscar doramas..."
                            className="w-full rounded-full bg-background-paper border border-gray-700 py-2 pl-9 pr-4 text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-2 text-sm text-text-secondary">
                        <Link to="/" className="cursor-pointer hover:text-white transition-colors">Início</Link>
                        <Link to="/categories" className="cursor-pointer hover:text-white transition-colors">Categorias</Link>
                        <Link to="/list" className="cursor-pointer hover:text-white transition-colors">Minha Lista</Link>
                    </div>

                    <div className="h-6 w-px bg-gray-800 mx-2 hidden md:block"></div>

                    <div className="flex items-center gap-3">
                        {user?.avatar ? (
                            <img src={user.avatar} alt={user.username} className="h-8 w-8 rounded-full border border-gray-700" />
                        ) : (
                            <div className="h-8 w-8 rounded-full bg-gray-800 flex items-center justify-center">
                                <User className="h-4 w-4 text-text-secondary" />
                            </div>
                        )}
                        <button
                            onClick={logout}
                            className="text-text-muted hover:text-primary transition-colors"
                            title="Sair"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
