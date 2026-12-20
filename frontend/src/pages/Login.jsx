import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    ArrowRight,
    CheckCircle2,
    KeyRound,
    Loader,
    LockKeyhole,
    Mail,
    Palette,
    ShieldCheck,
    Shirt,
    Sparkles,
    UserRound
} from 'lucide-react';

const text = {
    login: {
        eyebrow: 'Stylist studio',
        title: 'Chào mừng trở lại',
        subtitle: 'Đăng nhập để tiếp tục quản lý tủ đồ và tạo outfit phù hợp.',
        action: 'Đăng nhập'
    },
    register: {
        eyebrow: 'Tạo hồ sơ',
        title: 'Bắt đầu tủ đồ cá nhân',
        subtitle: 'Lưu quần áo, phong cách, lịch trình và packing list trong một nơi.',
        action: 'Đăng ký'
    },
    forgot: {
        eyebrow: 'Khôi phục',
        title: 'Gửi mã xác nhận',
        subtitle: 'Nhập email đã đăng ký. Nếu hợp lệ, mã 6 số sẽ được gửi tới email đó.',
        action: 'Gửi mã'
    },
    reset: {
        eyebrow: 'Xác minh',
        title: 'Đặt lại mật khẩu',
        subtitle: 'Nhập mã trong email và tạo mật khẩu mới. Mã có hiệu lực 15 phút.',
        action: 'Đặt lại'
    }
};

const tabs = [
    ['login', 'Đăng nhập'],
    ['register', 'Đăng ký'],
    ['forgot', 'Quên mật khẩu'],
    ['reset', 'Nhập mã']
];

export default function Login() {
    const [mode, setMode] = useState('login');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        resetCode: '',
        newPassword: ''
    });
    const [error, setError] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const googleButtonRef = useRef(null);

    const { login } = useAuth();
    const navigate = useNavigate();
    const copy = text[mode];
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

    const formTitle = useMemo(() => {
        if (mode === 'reset') {
            return `Mã đã gửi tới ${formData.email || 'email của bạn'}`;
        }
        return copy.subtitle;
    }, [copy.subtitle, formData.email, mode]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const switchMode = (nextMode) => {
        setMode(nextMode);
        setError(null);
        setMessage('');
    };

    const handleGoogleResponse = useCallback(async (response) => {
        const credential = response?.credential;
        if (!credential) {
            setError('Google chưa trả về mã xác thực. Vui lòng thử lại.');
            return;
        }

        setError(null);
        setMessage('');
        setGoogleLoading(true);

        try {
            const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/auth/google', { credential });
            login(res.data.user, res.data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể đăng nhập bằng Google lúc này.');
        } finally {
            setGoogleLoading(false);
        }
    }, [login, navigate]);

    useEffect(() => {
        if (!googleClientId || !googleButtonRef.current || !['login', 'register'].includes(mode)) return;

        let cancelled = false;
        const renderGoogleButton = () => {
            if (cancelled || !window.google?.accounts?.id || !googleButtonRef.current) return;
            googleButtonRef.current.innerHTML = '';
            window.google.accounts.id.initialize({
                client_id: googleClientId,
                callback: handleGoogleResponse
            });
            window.google.accounts.id.renderButton(googleButtonRef.current, {
                theme: 'filled_blue',
                size: 'large',
                shape: 'pill',
                text: mode === 'register' ? 'signup_with' : 'continue_with',
                logo_alignment: 'left',
                width: Math.min(400, googleButtonRef.current.getBoundingClientRect().width || 400)
            });
        };

        const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
        if (window.google?.accounts?.id) {
            renderGoogleButton();
        } else if (existingScript) {
            existingScript.addEventListener('load', renderGoogleButton, { once: true });
        } else {
            const script = document.createElement('script');
            script.src = 'https://accounts.google.com/gsi/client';
            script.async = true;
            script.defer = true;
            script.onload = renderGoogleButton;
            document.head.appendChild(script);
        }

        return () => {
            cancelled = true;
        };
    }, [googleClientId, handleGoogleResponse, mode]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setMessage('');
        setLoading(true);

        try {
            if (mode === 'login') {
                const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/auth/login', {
                    email: formData.email,
                    password: formData.password
                });
                login(res.data.user, res.data.token);
                navigate('/dashboard');
                return;
            }

            if (mode === 'register') {
                const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/auth/register', {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password
                });
                login(res.data.user, res.data.token);
                navigate('/dashboard');
                return;
            }

            if (mode === 'forgot') {
                const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/auth/forgot-password', { email: formData.email });
                setMessage(res.data.message);
                setMode('reset');
                return;
            }

            if (mode === 'reset') {
                const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/auth/reset-password', {
                    resetCode: formData.resetCode,
                    newPassword: formData.newPassword
                });
                setMessage(res.data.message);
                setMode('login');
                setFormData(prev => ({ ...prev, password: '', newPassword: '', resetCode: '' }));
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Có lỗi xảy ra, vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden px-4 py-5 lg:py-6">
            <div className="pointer-events-none absolute inset-0 auth-runway opacity-80" />
            <div className="relative mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl grid-cols-1 items-center gap-5 lg:grid-cols-[0.88fr_0.82fr]">
                <section className="relative hidden overflow-hidden rounded-[1.75rem] border border-white/70 bg-gray-950 p-6 text-white shadow-2xl lg:block">
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-pink-300 to-transparent" />
                    <div className="absolute right-0 top-0 h-full w-20 bg-gradient-to-b from-pink-400/20 via-cyan-300/10 to-transparent blur-2xl" />
                    <div className="relative z-10 flex min-h-[560px] flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-gray-950 shadow-lg">
                                        <Shirt className="h-6 w-6 text-pink-500" />
                                    </div>
                                    <div>
                                        <p className="text-xl font-black">AI Stylist</p>
                                        <p className="text-[11px] font-black uppercase tracking-wide text-white/45">Personal wardrobe OS</p>
                                    </div>
                                </div>
                                <div className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-black text-pink-100">
                                    Nhẹ · đẹp · thông minh
                                </div>
                            </div>

                            <div className="mt-8 max-w-2xl">
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-black text-pink-100">
                                    <Sparkles className="h-4 w-4 text-pink-300" />
                                    Tủ đồ có gu hơn mỗi ngày
                                </div>
                                <h1 className="mt-5 text-5xl font-black leading-[0.98] tracking-tight xl:text-6xl">
                                    Mặc đẹp từ chính tủ đồ của bạn.
                                </h1>
                                <p className="mt-5 max-w-xl text-base font-semibold leading-7 text-white/70">
                                    Upload quần áo, chỉnh metadata, gợi ý outfit theo thời tiết, phong thủy, lịch trình và hành lý.
                                </p>
                            </div>
                        </div>

                        <div>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <FeatureCard icon={Palette} label="Phối màu" value="Hài hòa outfit" />
                                <FeatureCard icon={ShieldCheck} label="Dọn tủ" value="Lọc món cần xem" />
                                <FeatureCard icon={Sparkles} label="Stylist AI" value="Theo hoàn cảnh" />
                            </div>
                            <div className="pointer-events-none mt-4 h-14 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
                                <div className="auth-scan absolute h-14 w-24 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                                <div className="grid h-full grid-cols-6">
                                    {['#0b1020', '#ec4899', '#7c3aed', '#22d3ee', '#facc15', '#ffffff'].map(color => (
                                        <div key={color} className="border-r border-white/5" style={{ backgroundColor: color, opacity: color === '#ffffff' ? 0.08 : 0.24 }} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="fashion-panel relative overflow-hidden rounded-[1.75rem] p-5 shadow-2xl md:p-7">
                    <div className="mb-5 flex items-start justify-between gap-4">
                        <div>
                            <p className="text-xs font-black uppercase tracking-wide text-pink-500">{copy.eyebrow}</p>
                            <h2 className="mt-2 text-3xl font-black tracking-tight text-gray-950 md:text-4xl">{copy.title}</h2>
                            <p className="mt-2 max-w-md text-sm font-semibold leading-6 text-gray-500">{formTitle}</p>
                        </div>
                        <div className="hidden shrink-0 items-center justify-center rounded-2xl bg-gray-950 p-4 text-pink-300 shadow-xl md:flex">
                            {mode === 'forgot' || mode === 'reset' ? <KeyRound className="h-6 w-6" /> : <LockKeyhole className="h-6 w-6" />}
                        </div>
                    </div>

                    <div className="mb-4 grid grid-cols-4 gap-1 rounded-2xl bg-white/70 p-1.5 text-[11px] font-black shadow-inner md:text-xs">
                        {tabs.map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => switchMode(key)}
                                className={`rounded-xl px-2 py-2 transition ${mode === key ? 'bg-gray-950 text-white shadow-lg' : 'text-gray-500 hover:bg-white hover:text-gray-900'}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {error && <Notice tone="error" message={error} />}
                    {message && <Notice tone="success" message={message} />}

                    <form className="space-y-3.5" onSubmit={handleSubmit}>
                        {mode === 'register' && (
                            <TextInput icon={UserRound} name="name" label="Tên hiển thị" value={formData.name} onChange={handleChange} placeholder="Ví dụ: Nguyen Van Dung" />
                        )}
                        {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
                            <TextInput icon={Mail} name="email" label="Email" type="email" value={formData.email} onChange={handleChange} placeholder="devdung@gmail.com" />
                        )}
                        {(mode === 'login' || mode === 'register') && (
                            <TextInput icon={LockKeyhole} name="password" label="Mật khẩu" type="password" value={formData.password} onChange={handleChange} placeholder="Ít nhất 6 ký tự" />
                        )}
                        {mode === 'reset' && (
                            <>
                                <TextInput icon={Mail} name="email" label="Email đã nhận mã" type="email" value={formData.email} onChange={handleChange} placeholder="devdung@gmail.com" />
                                <TextInput icon={KeyRound} name="resetCode" label="Mã xác nhận" value={formData.resetCode} onChange={handleChange} placeholder="6 chữ số trong email" inputMode="numeric" />
                                <TextInput icon={LockKeyhole} name="newPassword" label="Mật khẩu mới" type="password" value={formData.newPassword} onChange={handleChange} placeholder="Ít nhất 6 ký tự" />
                            </>
                        )}

                        <button type="submit" disabled={loading} className="fashion-button group flex w-full items-center justify-center gap-3 rounded-2xl px-5 py-4 text-base font-black disabled:opacity-60">
                            {loading ? <Loader className="h-5 w-5 animate-spin" /> : (
                                <>
                                    {copy.action}
                                    <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                                </>
                            )}
                        </button>
                    </form>

                    {(mode === 'login' || mode === 'register') && (
                        <div className="mt-5 rounded-[1.35rem] border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-pink-50 p-3 shadow-sm">
                            <div className="mb-3 flex items-center gap-3">
                                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-blue-200" />
                                <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase tracking-wide text-blue-600 shadow-sm">Đăng nhập nhanh</span>
                                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-pink-200" />
                            </div>
                            {googleClientId ? (
                                <div className="relative mx-auto min-h-[44px] w-full max-w-[400px]">
                                    <div ref={googleButtonRef} className={`google-oauth-slot w-full ${googleLoading ? 'pointer-events-none opacity-60' : ''}`} />
                                    {googleLoading && (
                                        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-blue-600/80">
                                            <Loader className="h-5 w-5 animate-spin text-white" />
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setError('Chưa cấu hình VITE_GOOGLE_CLIENT_ID ở frontend và GOOGLE_CLIENT_ID ở backend.')}
                                    className="flex w-full items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-600 shadow-sm transition hover:border-pink-200 hover:text-pink-600"
                                >
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 text-sm font-black text-blue-500">G</span>
                                    Tiếp tục với Google
                                </button>
                            )}
                        </div>
                    )}

                    <div className="mt-4 flex flex-col items-center gap-1.5 text-center">
                        {mode !== 'login' && (
                            <button onClick={() => switchMode('login')} className="text-sm font-black text-pink-600 hover:text-pink-700">Quay lại đăng nhập</button>
                        )}
                        {mode === 'login' && (
                            <>
                                <button onClick={() => switchMode('register')} className="text-sm font-black text-pink-600 hover:text-pink-700">Chưa có tài khoản? Đăng ký ngay</button>
                                <button onClick={() => switchMode('forgot')} className="text-sm font-bold text-gray-500 hover:text-pink-600">Quên mật khẩu?</button>
                            </>
                        )}
                        {mode === 'forgot' && (
                            <p className="max-w-md text-xs font-semibold leading-5 text-gray-500">
                                Hệ thống không hiện mã ra mà chỉ gửi qua email, nên email giả sẽ không thể lấy lại mật khẩu.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}

function FeatureCard({ icon: Icon, label, value }) {
    return (
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
            <Icon className="h-5 w-5 text-pink-300" />
            <p className="mt-4 text-[11px] font-black uppercase tracking-wide text-white/40">{label}</p>
            <p className="mt-1 text-sm font-black text-white">{value}</p>
        </div>
    );
}

function Notice({ tone, message }) {
    const success = tone === 'success';
    return (
        <div className={`mb-4 flex gap-3 rounded-2xl border p-3 text-sm font-bold ${success ? 'border-emerald-100 bg-emerald-50 text-emerald-700' : 'border-red-100 bg-red-50 text-red-600'}`}>
            {success ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <ShieldCheck className="h-5 w-5 shrink-0" />}
            <span>{message}</span>
        </div>
    );
}

function TextInput({ label, icon: Icon, ...props }) {
    return (
        <label className="block">
            <span className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500">{label}</span>
            <span className="fashion-input flex items-center gap-3 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-pink-300">
                {Icon && <Icon className="h-5 w-5 shrink-0 text-gray-400" />}
                <input
                    {...props}
                    required
                    minLength={props.type === 'password' ? 6 : undefined}
                    className="min-w-0 flex-1 bg-transparent font-bold text-gray-900 outline-none placeholder:text-gray-400"
                />
            </span>
        </label>
    );
}
