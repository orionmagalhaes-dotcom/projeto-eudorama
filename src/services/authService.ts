// =============================================
// EuDorama - Auth Service (localStorage)
// =============================================

import { EuDoramaUser, DeviceSession } from '../types';

const USERS_KEY = 'eudorama_users';
const SESSIONS_KEY = 'eudorama_sessions';
const CURRENT_SESSION_KEY = 'eudorama_current_session';

// Gerar ID único
function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Hash simples de senha (em produção usar bcrypt)
function hashPassword(password: string): string {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString(16);
}

// Gerar fingerprint do dispositivo
function getDeviceFingerprint(): string {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('EuDorama', 2, 2);
    }

    const fingerprint = [
        navigator.userAgent,
        navigator.language,
        screen.width + 'x' + screen.height,
        new Date().getTimezoneOffset(),
        canvas.toDataURL()
    ].join('|');

    return hashPassword(fingerprint);
}

// Obter informações do navegador
function getBrowserInfo(): string {
    const ua = navigator.userAgent;
    let browser = 'Unknown';

    if (ua.includes('Chrome')) browser = 'Chrome';
    else if (ua.includes('Firefox')) browser = 'Firefox';
    else if (ua.includes('Safari')) browser = 'Safari';
    else if (ua.includes('Edge')) browser = 'Edge';

    const isMobile = /Mobile|Android|iPhone|iPad/.test(ua);
    const device = isMobile ? 'Mobile' : 'Desktop';

    return `${browser} - ${device}`;
}

// Carregar usuários do localStorage
function loadUsers(): EuDoramaUser[] {
    try {
        const data = localStorage.getItem(USERS_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

// Salvar usuários no localStorage
function saveUsers(users: EuDoramaUser[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Carregar sessões do localStorage
function loadSessions(): DeviceSession[] {
    try {
        const data = localStorage.getItem(SESSIONS_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

// Salvar sessões no localStorage
function saveSessions(sessions: DeviceSession[]): void {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

// Inicializar admin padrão se não existir
export function initializeDefaultAdmin(): void {
    const users = loadUsers();
    const adminExists = users.some(u => u.role === 'admin');

    if (!adminExists) {
        const adminUser: EuDoramaUser = {
            id: generateId(),
            username: 'admin',
            email: 'admin@eudorama.com',
            passwordHash: hashPassword('admin123'),
            createdAt: new Date().toISOString(),
            isBlocked: false,
            maxDevices: 10,
            role: 'admin',
            favorites: [],
            watchHistory: []
        };
        users.push(adminUser);
        saveUsers(users);
        console.log('Admin padrão criado: admin / admin123');
    }
}

// Registrar novo usuário
export async function registerUser(
    username: string,
    email: string,
    password: string
): Promise<{ success: boolean; error?: string; user?: EuDoramaUser }> {
    const users = loadUsers();

    // Verificar se username já existe
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        return { success: false, error: 'Nome de usuário já existe' };
    }

    // Verificar se email já existe
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, error: 'E-mail já cadastrado' };
    }

    const newUser: EuDoramaUser = {
        id: generateId(),
        username,
        email,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
        isBlocked: false,
        maxDevices: 2,
        role: 'user',
        favorites: [],
        watchHistory: []
    };

    users.push(newUser);
    saveUsers(users);

    return { success: true, user: newUser };
}

// Login de usuário
export async function loginUser(
    username: string,
    password: string
): Promise<{ success: boolean; error?: string; user?: EuDoramaUser; sessionId?: string }> {
    const users = loadUsers();
    const user = users.find(
        u => (u.username.toLowerCase() === username.toLowerCase() ||
            u.email.toLowerCase() === username.toLowerCase())
    );

    if (!user) {
        return { success: false, error: 'Usuário não encontrado' };
    }

    if (user.passwordHash !== hashPassword(password)) {
        return { success: false, error: 'Senha incorreta' };
    }

    if (user.isBlocked) {
        return { success: false, error: 'Conta bloqueada. Entre em contato com o suporte.' };
    }

    // Verificar expiração
    if (user.expiresAt && new Date(user.expiresAt) < new Date()) {
        return { success: false, error: 'Sua assinatura expirou' };
    }

    // Verificar limite de dispositivos
    const sessions = loadSessions();
    const userSessions = sessions.filter(s => s.userId === user.id);
    const fingerprint = getDeviceFingerprint();

    // Verificar se este dispositivo já tem sessão
    const existingSession = userSessions.find(s => s.deviceFingerprint === fingerprint);

    if (!existingSession && userSessions.length >= user.maxDevices) {
        return {
            success: false,
            error: `Limite de ${user.maxDevices} dispositivo(s) atingido. Desconecte outro dispositivo para continuar.`
        };
    }

    // Criar ou atualizar sessão
    let sessionId: string;

    if (existingSession) {
        existingSession.lastActive = new Date().toISOString();
        sessionId = existingSession.id;
        saveSessions(sessions);
    } else {
        const newSession: DeviceSession = {
            id: generateId(),
            userId: user.id,
            deviceFingerprint: fingerprint,
            browserInfo: getBrowserInfo(),
            lastActive: new Date().toISOString(),
            createdAt: new Date().toISOString()
        };
        sessions.push(newSession);
        saveSessions(sessions);
        sessionId = newSession.id;
    }

    // Salvar sessão atual
    localStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify({ sessionId, userId: user.id }));

    return { success: true, user, sessionId };
}

// Logout
export function logoutUser(): void {
    const currentSession = getCurrentSession();

    if (currentSession) {
        const sessions = loadSessions();
        const index = sessions.findIndex(s => s.id === currentSession.sessionId);
        if (index !== -1) {
            sessions.splice(index, 1);
            saveSessions(sessions);
        }
    }

    localStorage.removeItem(CURRENT_SESSION_KEY);
}

// Obter sessão atual
export function getCurrentSession(): { sessionId: string; userId: string } | null {
    try {
        const data = localStorage.getItem(CURRENT_SESSION_KEY);
        return data ? JSON.parse(data) : null;
    } catch {
        return null;
    }
}

// Validar sessão atual
export function validateCurrentSession(): EuDoramaUser | null {
    const currentSession = getCurrentSession();

    if (!currentSession) return null;

    const users = loadUsers();
    const user = users.find(u => u.id === currentSession.userId);

    if (!user || user.isBlocked) {
        logoutUser();
        return null;
    }

    // Verificar expiração
    if (user.expiresAt && new Date(user.expiresAt) < new Date()) {
        logoutUser();
        return null;
    }

    // Atualizar última atividade
    const sessions = loadSessions();
    const session = sessions.find(s => s.id === currentSession.sessionId);

    if (session) {
        session.lastActive = new Date().toISOString();
        saveSessions(sessions);
    }

    return user;
}

// Obter usuário por ID
export function getUserById(id: string): EuDoramaUser | null {
    const users = loadUsers();
    return users.find(u => u.id === id) || null;
}

// Atualizar usuário
export function updateUser(userId: string, updates: Partial<EuDoramaUser>): boolean {
    const users = loadUsers();
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) return false;

    users[index] = { ...users[index], ...updates };
    saveUsers(users);
    return true;
}

// =============================================
// Funções do Admin
// =============================================

// Listar todos os usuários
export function getAllUsers(): EuDoramaUser[] {
    return loadUsers();
}

// Listar todas as sessões
export function getAllSessions(): DeviceSession[] {
    return loadSessions();
}

// Obter sessões de um usuário
export function getUserSessions(userId: string): DeviceSession[] {
    const sessions = loadSessions();
    return sessions.filter(s => s.userId === userId);
}

// Bloquear usuário
export function blockUser(userId: string): boolean {
    return updateUser(userId, { isBlocked: true });
}

// Desbloquear usuário
export function unblockUser(userId: string): boolean {
    return updateUser(userId, { isBlocked: false });
}

// Prolongar acesso do usuário
export function extendUserAccess(userId: string, days: number): boolean {
    const user = getUserById(userId);
    if (!user) return false;

    const currentExpiry = user.expiresAt ? new Date(user.expiresAt) : new Date();
    if (currentExpiry < new Date()) {
        currentExpiry.setTime(Date.now());
    }

    currentExpiry.setDate(currentExpiry.getDate() + days);
    return updateUser(userId, { expiresAt: currentExpiry.toISOString() });
}

// Desconectar dispositivo
export function disconnectDevice(sessionId: string): boolean {
    const sessions = loadSessions();
    const index = sessions.findIndex(s => s.id === sessionId);

    if (index === -1) return false;

    sessions.splice(index, 1);
    saveSessions(sessions);
    return true;
}

// Desconectar todos os dispositivos de um usuário
export function disconnectAllDevices(userId: string): void {
    const sessions = loadSessions();
    const filtered = sessions.filter(s => s.userId !== userId);
    saveSessions(filtered);
}

// Deletar usuário
export function deleteUser(userId: string): boolean {
    // Remover sessões do usuário
    disconnectAllDevices(userId);

    // Remover usuário
    const users = loadUsers();
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) return false;

    users.splice(index, 1);
    saveUsers(users);
    return true;
}

// Criar usuário (admin)
export function createUser(
    username: string,
    email: string,
    password: string,
    options?: {
        maxDevices?: number;
        expiresAt?: string;
        role?: 'user' | 'admin';
    }
): { success: boolean; error?: string; user?: EuDoramaUser } {
    const users = loadUsers();

    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        return { success: false, error: 'Nome de usuário já existe' };
    }

    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, error: 'E-mail já cadastrado' };
    }

    const newUser: EuDoramaUser = {
        id: generateId(),
        username,
        email,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
        isBlocked: false,
        maxDevices: options?.maxDevices ?? 2,
        role: options?.role ?? 'user',
        expiresAt: options?.expiresAt,
        favorites: [],
        watchHistory: []
    };

    users.push(newUser);
    saveUsers(users);

    return { success: true, user: newUser };
}
