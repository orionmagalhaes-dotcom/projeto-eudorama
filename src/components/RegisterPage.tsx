// =============================================
// EuDorama - Register Page Component
// =============================================

import React, { useState } from 'react';
import { Play, Mail, Lock, User, Eye, EyeOff, Loader2, AlertCircle, ArrowLeft, Sparkles, CheckCircle } from 'lucide-react';

interface RegisterPageProps {
    onRegister: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    onBack: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onRegister, onBack }) => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!username.trim() || !email.trim() || !password.trim()) {
            setError('Preencha todos os campos');
            return;
        }

        if (password.length < 4) {
            setError('A senha deve ter no mínimo 4 caracteres');
            return;
        }

        if (password !== confirmPassword) {
            setError('As senhas não coincidem');
            return;
        }

        if (!email.includes('@')) {
            setError('E-mail inválido');
            return;
        }

        setLoading(true);
        const result = await onRegister(username, email, password);
        setLoading(false);

        if (!result.success) {
            setError(result.error || 'Erro ao criar conta');
        }
    };

    const passwordStrength = () => {
        if (password.length === 0) return { level: 0, text: '', color: '' };
        if (password.length < 4) return { level: 1, text: 'Fraca', color: 'bg-red-500' };
        if (password.length < 6) return { level: 2, text: 'Média', color: 'bg-yellow-500' };
        if (password.length < 8) return { level: 3, text: 'Boa', color: 'bg-blue-500' };
        return { level: 4, text: 'Forte', color: 'bg-green-500' };
    };

    const strength = passwordStrength();

    return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{
            background: 'linear-gradient(135deg, #fce7f3 0%, #e0f2fe 50%, #fce7f3 100%)'
        }}>
            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-20 -right-20 w-96 h-96 bg-gradient-to-bl from-pink-300/40 to-sky-300/40 rounded-full blur-3xl" />
                <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-gradient-to-tr from-sky-300/40 to-pink-300/40 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-md animate-slide-up relative z-10">
                <div className="card p-8">
                    {/* Back button */}
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-700 mb-6"
                    >
                        <ArrowLeft size={16} />
                        Voltar ao login
                    </button>

                    {/* Logo */}
                    <div className="text-center mb-6">
                        <div className="flex items-center justify-center gap-3 mb-3">
                            <div className="logo-icon">
                                <Play size={20} fill="currentColor" />
                            </div>
                            <h1 className="text-3xl font-bold" style={{
                                background: 'linear-gradient(135deg, #ec4899 0%, #0ea5e9 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>
                                EuDorama
                            </h1>
                        </div>
                        <p className="text-sm font-semibold text-sky-500 flex items-center justify-center gap-1">
                            <Sparkles size={14} />
                            Crie sua conta gratuita
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Username */}
                        <div className="input-group">
                            <label className="input-label">Usuário</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    className="input w-full pl-10"
                                    placeholder="Escolha um nome de usuário"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="input-group">
                            <label className="input-label">E-mail</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="email"
                                    className="input w-full pl-10"
                                    placeholder="seu@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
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
                                    placeholder="Mínimo 4 caracteres"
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
                            {/* Password strength */}
                            {password.length > 0 && (
                                <div className="mt-2">
                                    <div className="flex gap-1 mb-1">
                                        {[1, 2, 3, 4].map((level) => (
                                            <div
                                                key={level}
                                                className={`h-1 flex-1 rounded-full transition-all ${level <= strength.level ? strength.color : 'bg-gray-200'}`}
                                            />
                                        ))}
                                    </div>
                                    <p className={`text-xs font-medium ${strength.level <= 2 ? 'text-red-500' : strength.level === 3 ? 'text-blue-500' : 'text-green-500'}`}>
                                        Senha: {strength.text}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="input-group">
                            <label className="input-label">Confirmar Senha</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className="input w-full pl-10 pr-10"
                                    placeholder="Digite a senha novamente"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    disabled={loading}
                                />
                                {confirmPassword && password === confirmPassword && (
                                    <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" size={18} />
                                )}
                            </div>
                        </div>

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
                            className="btn btn-primary w-full py-3 text-base mt-2"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    Criar Conta
                                    <Sparkles size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Terms */}
                    <p className="mt-6 text-xs text-center text-gray-400">
                        Ao criar uma conta, você concorda com nossos{' '}
                        <span className="text-pink-500 cursor-pointer hover:underline">Termos de Uso</span>
                        {' '}e{' '}
                        <span className="text-pink-500 cursor-pointer hover:underline">Política de Privacidade</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
