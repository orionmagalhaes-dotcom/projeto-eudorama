// =============================================
// EuDorama - Traduções PT-BR
// =============================================

// Traduções de gêneros
export const genreTranslations: Record<string, string> = {
    'action': 'Ação',
    'adventure': 'Aventura',
    'comedy': 'Comédia',
    'crime': 'Crime',
    'documentary': 'Documentário',
    'drama': 'Drama',
    'family': 'Família',
    'fantasy': 'Fantasia',
    'food': 'Culinária',
    'historical': 'Histórico',
    'horror': 'Terror',
    'law': 'Jurídico',
    'life': 'Vida',
    'martial arts': 'Artes Marciais',
    'mature': 'Adulto',
    'medical': 'Médico',
    'melodrama': 'Melodrama',
    'military': 'Militar',
    'music': 'Música',
    'mystery': 'Mistério',
    'political': 'Político',
    'psychological': 'Psicológico',
    'romance': 'Romance',
    'school': 'Escola',
    'sci-fi': 'Ficção Científica',
    'sports': 'Esportes',
    'supernatural': 'Sobrenatural',
    'suspense': 'Suspense',
    'thriller': 'Thriller',
    'wuxia': 'Wuxia',
    'youth': 'Juventude',
};

// Traduções de países
export const countryTranslations: Record<string, string> = {
    'china': 'China',
    'hong kong': 'Hong Kong',
    'india': 'Índia',
    'indonesia': 'Indonésia',
    'japan': 'Japão',
    'korea': 'Coreia do Sul',
    'philippines': 'Filipinas',
    'taiwan': 'Taiwan',
    'thailand': 'Tailândia',
    'vietnam': 'Vietnã',
};

// Traduções de status
export const statusTranslations: Record<string, string> = {
    'ongoing': 'Em Andamento',
    'completed': 'Finalizado',
    'movie': 'Filme',
};

// Traduções de UI
export const uiTranslations = {
    // Navigation
    home: 'Início',
    seriesList: 'Lista de Séries',
    azList: 'Lista A-Z',
    favorites: 'Favoritos',
    history: 'Histórico',
    search: 'Buscar',
    admin: 'Painel Admin',

    // Actions
    play: 'Assistir',
    addToFavorites: 'Adicionar aos Favoritos',
    removeFromFavorites: 'Remover dos Favoritos',
    share: 'Compartilhar',

    // Labels
    episodes: 'Episódios',
    episode: 'Episódio',
    synopsis: 'Sinopse',
    cast: 'Elenco',
    director: 'Diretor',
    network: 'Emissora',
    year: 'Ano',
    country: 'País',
    genres: 'Gêneros',
    status: 'Status',

    // Sections
    featured: 'Destaque',
    hotSeries: 'Séries Quentes',
    latestReleases: 'Últimos Lançamentos',
    recommendations: 'Recomendações',
    popular: 'Populares',
    ongoing: 'Em Andamento',
    movies: 'Filmes',

    // Auth
    login: 'Entrar',
    logout: 'Sair',
    register: 'Cadastrar',
    username: 'Usuário',
    email: 'E-mail',
    password: 'Senha',
    confirmPassword: 'Confirmar Senha',
    keepLoggedIn: 'Manter conectado',
    forgotPassword: 'Esqueceu a senha?',
    noAccount: 'Não tem conta?',
    hasAccount: 'Já tem conta?',

    // Messages
    welcomeBack: 'Bem-vindo de volta!',
    loginError: 'Usuário ou senha incorretos',
    sessionExpired: 'Sua sessão expirou',
    maxDevicesReached: 'Limite de dispositivos atingido',
    accountBlocked: 'Conta bloqueada',

    // Admin
    users: 'Usuários',
    devices: 'Dispositivos',
    settings: 'Configurações',
    block: 'Bloquear',
    unblock: 'Desbloquear',
    extend: 'Prolongar',
    disconnect: 'Desconectar',

    // Misc
    loading: 'Carregando...',
    noResults: 'Nenhum resultado encontrado',
    error: 'Erro',
    retry: 'Tentar novamente',
};

// Função para traduzir gênero
export function translateGenre(genre: string): string {
    const key = genre.toLowerCase().trim();
    return genreTranslations[key] || genre;
}

// Função para traduzir país
export function translateCountry(country: string): string {
    const key = country.toLowerCase().trim();
    return countryTranslations[key] || country;
}

// Função para traduzir status
export function translateStatus(status: string): string {
    const key = status.toLowerCase().trim();
    return statusTranslations[key] || status;
}

// Função para traduzir lista de gêneros
export function translateGenres(genres: string[]): string[] {
    return genres.map(translateGenre);
}
