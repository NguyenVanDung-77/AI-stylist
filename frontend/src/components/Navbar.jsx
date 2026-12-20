import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { useWeather } from '../context/WeatherContext';
import { languageOptions } from '../i18n/translations';
import {
    BarChart3,
    Briefcase,
    CalendarClock,
    CalendarCheck,
    ChevronDown,
    Cloud,
    CloudRain,
    CloudSun,
    Heart,
    Images,
    Languages,
    Lightbulb,
    LogOut,
    Menu,
    Moon,
    Palette,
    Gauge,
    ShieldCheck,
    Shirt,
    ShoppingBag,
    Sparkles,
    Sun,
    User as UserIcon,
    Wand2,
    X
} from 'lucide-react';

const navItems = [
    { to: '/dashboard', label: 'Tổng quan', icon: BarChart3 },
    { to: '/wardrobe', label: 'Tủ đồ', icon: Shirt },
    { to: '/recommendation', label: 'Outfit', icon: Sparkles },
    { to: '/outfit-plans', label: 'Kế hoạch', icon: CalendarClock },
    { to: '/packing-list', label: 'Hành lý', icon: Briefcase },
    { to: '/lookbook', label: 'Lookbook', icon: Images },
    { to: '/wardrobe-report', label: 'Báo cáo', icon: Gauge },
    { to: '/insights', label: 'Insight', icon: Lightbulb },
    { to: '/wear-history', label: 'Lịch mặc', icon: CalendarCheck },
    { to: '/wishlist', label: 'Cần mua', icon: ShoppingBag },
    { to: '/try-on', label: 'Thử đồ', icon: Wand2 },
    { to: '/color-harmony', label: 'Màu', icon: Palette },
    { to: '/cleanup', label: 'Dọn tủ', icon: Heart }
];

const degreeSymbol = String.fromCharCode(176);

function WeatherIcon({ theme }) {
    if (theme === 'hot') return <Sun className="h-4 w-4 animate-[weather-float_2.4s_ease-in-out_infinite] text-amber-500" />;
    if (theme === 'rain') return <CloudRain className="h-4 w-4 animate-[weather-float_2.4s_ease-in-out_infinite] text-sky-600" />;
    if (theme === 'cloudy') return <Cloud className="h-4 w-4 animate-[weather-float_2.4s_ease-in-out_infinite] text-slate-500" />;
    if (theme === 'night') return <Moon className="h-4 w-4 animate-[weather-float_2.4s_ease-in-out_infinite] text-indigo-200" />;
    return <CloudSun className="h-4 w-4 animate-[weather-float_2.4s_ease-in-out_infinite] text-cyan-600" />;
}

function Brand({ compact = false }) {
    return (
        <Link to="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gray-950 text-white shadow-lg">
                <Shirt className="h-6 w-6 text-pink-300" />
            </span>
            {!compact && <span className="text-xl font-black tracking-tight text-gray-950">AI Stylist</span>}
        </Link>
    );
}

function WeatherSelector({ compact = false, onPick }) {
    const { weather, weatherTheme, locationId, locations, selectLocation, loading } = useWeather();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const closeOnOutsideClick = (event) => {
            if (ref.current && !ref.current.contains(event.target)) setOpen(false);
        };
        document.addEventListener('mousedown', closeOnOutsideClick);
        return () => document.removeEventListener('mousedown', closeOnOutsideClick);
    }, [open]);

    const activeLocation = locations.find(item => item.id === locationId);
    const temp = weather ? Math.round(weather.feelsLike ?? weather.temp) : null;

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen(value => !value)}
                className={`weather-capsule weather-capsule-${weatherTheme} flex h-12 w-full items-center gap-2.5 rounded-2xl px-3 text-left shadow-sm transition-transform hover:-translate-y-0.5`}
            >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/85 shadow-sm">
                    <WeatherIcon theme={weatherTheme} />
                </span>
                {!compact && (
                    <span className="min-w-0 flex-1 leading-tight">
                        <span className="block text-sm font-black text-gray-950">{temp !== null ? `${temp}${degreeSymbol}` : loading ? '...' : '--'}</span>
                        <span className="block truncate text-xs font-bold text-gray-600">{activeLocation?.label || 'Thời tiết'}</span>
                    </span>
                )}
                <ChevronDown className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className="weather-menu absolute left-0 top-14 z-50 w-72 overflow-hidden rounded-3xl border border-white/90 bg-slate-50/95 p-2 shadow-[0_28px_90px_rgba(15,23,42,0.28)] backdrop-blur-2xl">
                    <div className={`rounded-2xl px-4 py-3 weather-panel-${weatherTheme}`}>
                        <p className="text-xs font-black uppercase tracking-wide text-gray-500">Thời tiết phối đồ</p>
                        <p className="mt-1 text-lg font-black text-gray-950">
                            {weather ? `${temp}${degreeSymbol}C tại ${weather.city}` : 'Đang chờ dữ liệu'}
                        </p>
                        <p className="text-xs font-semibold text-gray-600">
                            {weather?.displayDescription || weather?.description || 'Chọn khu vực để đồng bộ gợi ý outfit'}
                        </p>
                    </div>
                    <div className="mt-2 grid gap-1">
                        {locations.map(item => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    selectLocation(item.id);
                                    setOpen(false);
                                    onPick?.();
                                }}
                                className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-left transition-colors ${item.id === locationId ? 'bg-gray-950 text-white' : 'text-gray-700 hover:bg-pink-50'}`}
                            >
                                <span>
                                    <span className="block text-sm font-black">{item.label}</span>
                                    <span className={`block text-xs font-semibold ${item.id === locationId ? 'text-white/60' : 'text-gray-500'}`}>{item.detail}</span>
                                </span>
                                {item.id === locationId && <WeatherIcon theme={weatherTheme} />}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function LanguageSelector() {
    const { language, setLanguage, t } = useI18n();
    return (
        <label className="fashion-chip flex h-11 w-full items-center gap-2 rounded-2xl px-3">
            <Languages className="h-4 w-4 shrink-0 text-gray-500" />
            <span className="sr-only">{t('nav.language')}</span>
            <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm font-bold text-gray-700 focus:outline-none"
            >
                {languageOptions.filter(item => item.code === 'vi').map(item => (
                    <option key={item.code} value={item.code}>{'Tiếng Việt'}</option>
                ))}
            </select>
        </label>
    );
}

function NavLinks({ user, onNavigate }) {
    const location = useLocation();
    const items = user?.role === 'admin'
        ? [...navItems, { to: '/admin', label: 'Quản trị', icon: ShieldCheck, admin: true }]
        : navItems;

    return (
        <div className="space-y-1.5">
            {items.map(item => {
                const Icon = item.icon;
                const active = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
                return (
                    <Link
                        key={item.to}
                        to={item.to}
                        onClick={onNavigate}
                        className={`flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-black transition-colors ${active ? 'bg-gray-950 text-white shadow-lg shadow-gray-950/10' : item.admin ? 'text-indigo-600 hover:bg-indigo-50' : 'text-gray-600 hover:bg-white/80 hover:text-pink-600'}`}
                    >
                        {Icon && <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-pink-200' : ''}`} />}
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </div>
    );
}

function UserActions({ user, onLogout, onNavigate }) {
    return (
        <div className="space-y-2 border-t border-white/70 pt-4">
            <Link
                to="/profile"
                onClick={onNavigate}
                className="fashion-chip flex min-h-12 items-center gap-3 rounded-2xl px-3 py-2 text-gray-800 transition-colors hover:bg-white"
            >
                <UserIcon className="h-5 w-5 shrink-0 text-pink-500" />
                <span className="min-w-0">
                    <span className="block truncate text-sm font-black">{user.name}</span>
                    <span className="block truncate text-xs font-semibold text-gray-500">{user.email}</span>
                </span>
            </Link>
            <button
                onClick={onLogout}
                className="sidebar-logout flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-sm font-black text-red-500 transition-colors hover:bg-red-50 hover:text-red-700"
            >
                <LogOut className="h-5 w-5" />
                Thoát
            </button>
        </div>
    );
}

function SidebarContent({ user, onLogout, onNavigate }) {
    return (
        <div className="flex h-full flex-col gap-4">
            <div className="px-1 pt-1">
                <Brand />
            </div>
            <div className="space-y-2">
                <WeatherSelector onPick={onNavigate} />
                <LanguageSelector />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                <NavLinks user={user} onNavigate={onNavigate} />
            </div>
            <UserActions user={user} onLogout={onLogout} onNavigate={onNavigate} />
        </div>
    );
}

export default function Navbar() {
    const { user, logout } = useAuth();
    const { t } = useI18n();
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        setMobileOpen(false);
        navigate('/login');
    };

    if (!user) {
        return (
            <nav className="sticky top-0 z-50 border-b border-white/60 bg-white/76 shadow-sm backdrop-blur-xl">
                <div className="mx-auto flex h-16 max-w-[1260px] items-center justify-between px-4 sm:px-5 lg:px-6">
                    <Brand />
                    <Link to="/login" className="fashion-button rounded-full px-5 py-2 font-bold transition-transform hover:-translate-y-0.5">
                        {t('nav.login')}
                    </Link>
                </div>
            </nav>
        );
    }

    return (
        <>
      <aside className="app-sidebar fixed inset-y-0 left-0 z-50 hidden w-64 border-r border-white/70 bg-white/76 p-4 shadow-[18px_0_60px_rgba(88,28,135,0.08)] backdrop-blur-xl lg:block">
                <SidebarContent user={user} onLogout={handleLogout} />
            </aside>

            <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/70 bg-white/82 px-3 shadow-sm backdrop-blur-xl lg:hidden">
                <div className="flex h-16 items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gray-950 text-white shadow-lg"
                        aria-label="Mở menu"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    <Brand />
                    <Link to="/profile" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-pink-500 shadow-sm">
                        <UserIcon className="h-5 w-5" />
                    </Link>
                </div>
            </nav>

            {mobileOpen && (
                <div className="fixed inset-0 z-[60] lg:hidden">
                    <button
                        type="button"
                        aria-label="Đóng menu"
                        className="absolute inset-0 bg-gray-950/35 backdrop-blur-sm"
                        onClick={() => setMobileOpen(false)}
                    />
        <aside className="app-sidebar absolute inset-y-0 left-0 w-[min(86vw,19rem)] border-r border-white/70 bg-white/92 p-4 shadow-[18px_0_70px_rgba(15,23,42,0.25)] backdrop-blur-2xl">
                        <div className="mb-4 flex items-center justify-between">
                            <Brand />
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gray-100 text-gray-700"
                                aria-label="Đóng menu"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <SidebarContent user={user} onLogout={handleLogout} onNavigate={() => setMobileOpen(false)} />
                    </aside>
                </div>
            )}
        </>
    );
}

