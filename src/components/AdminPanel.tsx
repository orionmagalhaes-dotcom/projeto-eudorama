// =============================================
// EuDorama - Admin Panel Component
// =============================================

import React, { useState, useEffect } from 'react';
import {
    Users, Smartphone, Settings, Plus, Trash2, Ban, Check,
    Clock, RefreshCw, AlertCircle, UserPlus, Eye, EyeOff,
    Calendar, Shield, LogOut
} from 'lucide-react';
import { EuDoramaUser, DeviceSession } from '../types';
import {
    getAllUsers,
    getAllSessions,
    getUserSessions,
    blockUser,
    unblockUser,
    extendUserAccess,
    disconnectDevice,
    disconnectAllDevices,
    deleteUser,
    createUser
} from '../services/authService';

interface AdminPanelProps {
    currentUser: EuDoramaUser;
}

type Tab = 'users' | 'devices' | 'create';

export const AdminPanel: React.FC<AdminPanelProps> = ({ currentUser }) => {
    const [tab, setTab] = useState<Tab>('users');
    const [users, setUsers] = useState<EuDoramaUser[]>([]);
    const [sessions, setSessions] = useState<DeviceSession[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // Create user form
    const [newUsername, setNewUsername] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [newMaxDevices, setNewMaxDevices] = useState(2);
    const [newExpiresInDays, setNewExpiresInDays] = useState(30);
    const [createError, setCreateError] = useState('');
    const [createSuccess, setCreateSuccess] = useState('');

    const loadData = () => {
        setUsers(getAllUsers());
        setSessions(getAllSessions());
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleBlockUser = (userId: string) => {
        blockUser(userId);
        loadData();
    };

    const handleUnblockUser = (userId: string) => {
        unblockUser(userId);
        loadData();
    };

    const handleExtendAccess = (userId: string, days: number) => {
        extendUserAccess(userId, days);
        loadData();
    };

    const handleDisconnectDevice = (sessionId: string) => {
        disconnectDevice(sessionId);
        loadData();
    };

    const handleDisconnectAllDevices = (userId: string) => {
        disconnectAllDevices(userId);
        loadData();
    };

    const handleDeleteUser = (userId: string) => {
        if (confirm('Tem certeza que deseja excluir este usuário?')) {
            deleteUser(userId);
            loadData();
        }
    };

    const handleCreateUser = (e: React.FormEvent) => {
        e.preventDefault();
        setCreateError('');
        setCreateSuccess('');

        if (!newUsername.trim() || !newEmail.trim() || !newPassword.trim()) {
            setCreateError('Preencha todos os campos');
            return;
        }

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + newExpiresInDays);

        const result = createUser(newUsername, newEmail, newPassword, {
            maxDevices: newMaxDevices,
            expiresAt: expiresAt.toISOString(),
            role: 'user'
        });

        if (result.success) {
            setCreateSuccess(`Usuário "${newUsername}" criado com sucesso!`);
            setNewUsername('');
            setNewEmail('');
            setNewPassword('');
            setNewMaxDevices(2);
            setNewExpiresInDays(30);
            loadData();
        } else {
            setCreateError(result.error || 'Erro ao criar usuário');
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const isExpired = (expiresAt?: string) => {
        if (!expiresAt) return false;
        return new Date(expiresAt) < new Date();
    };

    const getDaysRemaining = (expiresAt?: string) => {
        if (!expiresAt) return null;
        const diff = new Date(expiresAt).getTime() - Date.now();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    };

    return (
        <div className="container py-6 animate-fade-in">
            <div className="mb-6">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Shield className="text-pink-500" />
                    Painel Administrativo
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                    Gerencie usuários e dispositivos conectados
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="card p-4 text-center">
                    <div className="text-2xl font-bold text-sky-600">{users.length}</div>
                    <div className="text-sm text-gray-500">Usuários</div>
                </div>
                <div className="card p-4 text-center">
                    <div className="text-2xl font-bold text-pink-600">{sessions.length}</div>
                    <div className="text-sm text-gray-500">Dispositivos</div>
                </div>
                <div className="card p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">
                        {users.filter(u => !u.isBlocked && !isExpired(u.expiresAt)).length}
                    </div>
                    <div className="text-sm text-gray-500">Ativos</div>
                </div>
                <div className="card p-4 text-center">
                    <div className="text-2xl font-bold text-red-600">
                        {users.filter(u => u.isBlocked).length}
                    </div>
                    <div className="text-sm text-gray-500">Bloqueados</div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b pb-2">
                <button
                    onClick={() => setTab('users')}
                    className={`nav-item ${tab === 'users' ? 'active' : ''}`}
                >
                    <Users size={18} />
                    Usuários
                </button>
                <button
                    onClick={() => setTab('devices')}
                    className={`nav-item ${tab === 'devices' ? 'active' : ''}`}
                >
                    <Smartphone size={18} />
                    Dispositivos
                </button>
                <button
                    onClick={() => setTab('create')}
                    className={`nav-item ${tab === 'create' ? 'active' : ''}`}
                >
                    <UserPlus size={18} />
                    Criar Usuário
                </button>
            </div>

            {/* Users Tab */}
            {tab === 'users' && (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <button onClick={loadData} className="btn btn-ghost">
                            <RefreshCw size={16} />
                            Atualizar
                        </button>
                    </div>

                    {users.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            Nenhum usuário cadastrado
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {users.map((user) => {
                                const userSessions = sessions.filter(s => s.userId === user.id);
                                const daysRemaining = getDaysRemaining(user.expiresAt);

                                return (
                                    <div key={user.id} className="card p-4">
                                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                                            {/* User info */}
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-pink-400 flex items-center justify-center text-white font-bold">
                                                        {user.username.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold flex items-center gap-2">
                                                            {user.username}
                                                            {user.role === 'admin' && (
                                                                <span className="badge badge-primary text-xs">Admin</span>
                                                            )}
                                                            {user.isBlocked && (
                                                                <span className="badge badge-error text-xs">Bloqueado</span>
                                                            )}
                                                        </p>
                                                        <p className="text-sm text-gray-500">{user.email}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Status */}
                                            <div className="flex items-center gap-4 text-sm">
                                                <div className="text-center">
                                                    <div className="font-semibold">{userSessions.length}/{user.maxDevices}</div>
                                                    <div className="text-xs text-gray-500">Dispositivos</div>
                                                </div>

                                                {user.expiresAt && (
                                                    <div className={`text-center ${isExpired(user.expiresAt) ? 'text-red-500' : daysRemaining && daysRemaining <= 7 ? 'text-orange-500' : 'text-green-500'}`}>
                                                        <div className="font-semibold">
                                                            {isExpired(user.expiresAt) ? 'Expirado' : `${daysRemaining}d`}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Validade</div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex flex-wrap gap-2">
                                                {user.role !== 'admin' && (
                                                    <>
                                                        {user.isBlocked ? (
                                                            <button
                                                                onClick={() => handleUnblockUser(user.id)}
                                                                className="btn btn-ghost text-green-600 text-sm"
                                                            >
                                                                <Check size={14} />
                                                                Desbloquear
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleBlockUser(user.id)}
                                                                className="btn btn-ghost text-orange-600 text-sm"
                                                            >
                                                                <Ban size={14} />
                                                                Bloquear
                                                            </button>
                                                        )}

                                                        <button
                                                            onClick={() => handleExtendAccess(user.id, 30)}
                                                            className="btn btn-ghost text-sky-600 text-sm"
                                                        >
                                                            <Calendar size={14} />
                                                            +30 dias
                                                        </button>

                                                        <button
                                                            onClick={() => handleDisconnectAllDevices(user.id)}
                                                            className="btn btn-ghost text-purple-600 text-sm"
                                                        >
                                                            <LogOut size={14} />
                                                            Deslogar
                                                        </button>

                                                        <button
                                                            onClick={() => handleDeleteUser(user.id)}
                                                            className="btn btn-ghost text-red-600 text-sm"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Devices Tab */}
            {tab === 'devices' && (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <button onClick={loadData} className="btn btn-ghost">
                            <RefreshCw size={16} />
                            Atualizar
                        </button>
                    </div>

                    {sessions.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            Nenhum dispositivo conectado
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {sessions.map((session) => {
                                const user = users.find(u => u.id === session.userId);

                                return (
                                    <div key={session.id} className="card p-4">
                                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <Smartphone className="text-sky-500" size={20} />
                                                    <div>
                                                        <p className="font-semibold">{session.browserInfo}</p>
                                                        <p className="text-sm text-gray-500">
                                                            Usuário: {user?.username || 'Desconhecido'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-sm text-gray-500 flex items-center gap-1">
                                                <Clock size={14} />
                                                {formatDate(session.lastActive)}
                                            </div>

                                            <button
                                                onClick={() => handleDisconnectDevice(session.id)}
                                                className="btn btn-ghost text-red-600 text-sm"
                                            >
                                                <LogOut size={14} />
                                                Desconectar
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Create User Tab */}
            {tab === 'create' && (
                <div className="max-w-md mx-auto">
                    <div className="card p-6">
                        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <UserPlus size={20} className="text-pink-500" />
                            Criar Novo Usuário
                        </h2>

                        <form onSubmit={handleCreateUser} className="space-y-4">
                            <div className="input-group">
                                <label className="input-label">Nome de Usuário</label>
                                <input
                                    type="text"
                                    className="input w-full"
                                    value={newUsername}
                                    onChange={(e) => setNewUsername(e.target.value)}
                                    placeholder="usuario123"
                                />
                            </div>

                            <div className="input-group">
                                <label className="input-label">E-mail</label>
                                <input
                                    type="email"
                                    className="input w-full"
                                    value={newEmail}
                                    onChange={(e) => setNewEmail(e.target.value)}
                                    placeholder="usuario@email.com"
                                />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Senha</label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? 'text' : 'password'}
                                        className="input w-full pr-10"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••"
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                    >
                                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="input-group">
                                    <label className="input-label">Máx. Dispositivos</label>
                                    <input
                                        type="number"
                                        className="input w-full"
                                        value={newMaxDevices}
                                        onChange={(e) => setNewMaxDevices(parseInt(e.target.value) || 1)}
                                        min={1}
                                        max={10}
                                    />
                                </div>

                                <div className="input-group">
                                    <label className="input-label">Validade (dias)</label>
                                    <input
                                        type="number"
                                        className="input w-full"
                                        value={newExpiresInDays}
                                        onChange={(e) => setNewExpiresInDays(parseInt(e.target.value) || 30)}
                                        min={1}
                                        max={365}
                                    />
                                </div>
                            </div>

                            {createError && (
                                <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                                    <AlertCircle size={16} />
                                    {createError}
                                </div>
                            )}

                            {createSuccess && (
                                <div className="flex items-center gap-2 text-green-600 text-sm bg-green-50 p-3 rounded-lg">
                                    <Check size={16} />
                                    {createSuccess}
                                </div>
                            )}

                            <button type="submit" className="btn btn-primary w-full py-3">
                                <Plus size={18} />
                                Criar Usuário
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPanel;
