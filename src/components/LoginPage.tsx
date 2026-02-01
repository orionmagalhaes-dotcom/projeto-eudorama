// =============================================
// EuDorama - Login Page Component
// =============================================

import React, { useState } from 'react';
import { Play, Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, UserPlus, Sparkles, ShieldCheck } from 'lucide-react';

interface LoginPageProps {
    onLogin: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
    onRegister: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onRegister }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [keepConnected, setKeepConnected] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!username.trim() || !password.trim()) {
            setError('Preencha todos os campos');
            return;
        }

        setLoading(true);
        const result = await onLogin(username, password);
        setLoading(false);

        if (!result.success) {
            setError(result.error || 'Erro ao fazer login');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{
            background: 'linear-gradient(135deg, #e0f2fe 0%, #fce7f3 50%, #e0f2fe 100%)'
        }}>
            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-20 -left-20 w-96 h-96 bg-gradient-to-br from-sky-300/40 to-pink-300/40 rounded-full blur-3xl" />
                <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-gradient-to-tl from-pink-300/40 to-sky-300/40 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-md animate-slide-up relative z-10">
                <div className="card p-8">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <div className="flex items-center justify-center gap-3 mb-3">
                            <div className="logo-icon">
                                <Play size={20} fill="currentColor" />
                            </div>
                            <h1 className="text-3xl font-bold" style={{
                                background: 'linear-gradient(135deg, #0ea5e9 0%, #ec4899 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>
                                EuDorama
                            </h1>
                        </div>
                        <p className="text-sm font-semibold text-pink-500 flex items-center justify-center gap-1">
                            <Sparkles size={14} />
                            Seu portal de doramas asiáticos
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Username/Email */}
                        <div className="input-group">
                            <label className="input-label">Usuário ou E-mail</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    className="input w-full pl-10"
                                    placeholder="Digite seu usuário ou e-mail"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="input-group">
                            <label className="input-label">Senha</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className="input w-full pl-10 pr-10"
                                    placeholder="Digite sua senha"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Keep connected */}
                        <label className="flex items-center gap-3 cursor-pointer py-1">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${keepConnected ? 'bg-pink-500 border-pink-500' : 'bg-white border-gray-300'}`}>
                                {keepConnected && (
                                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </div>
                            <input
                                type="checkbox"
                                className="hidden"
                                checked={keepConnected}
                                onChange={(e) => setKeepConnected(e.target.checked)}
                            />
                            <span className="text-sm font-medium text-gray-600">Manter conectado</span>
                        </label>

                        {/* Error message */}
                        {error && (
                            <div className="flex items-center gap-2 text-red-600 font-semibold text-sm bg-red-50 border border-red-100 p-3 rounded-xl">
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}

                        {/* Submit button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary w-full py-3 text-base"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    Entrar
                                    <Play size={18} fill="currentColor" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Register link */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-500">
                            Não tem conta?{' '}
                            <button
                                onClick={onRegister}
                                className="font-semibold text-pink-500 hover:text-pink-600 inline-flex items-center gap-1"
                            >
                                <UserPlus size={14} />
                                Cadastrar
                            </button>
                        </p>
                    </div>

                    {/* Security footer */}
                    <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                        <div className="inline-flex items-center gap-2 text-xs text-green-700 font-semibold bg-green-50 px-3 py-1 rounded-full border border-green-100">
                            <ShieldCheck size={14} />
                            Site Seguro & Verificado
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
