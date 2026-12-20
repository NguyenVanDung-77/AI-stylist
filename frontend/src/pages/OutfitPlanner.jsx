import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import {
    CalendarClock,
    CalendarPlus,
    CloudSun,
    Loader,
    RefreshCw,
    Sparkles,
    Trash2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWeather } from '../context/WeatherContext';
import { useI18n } from '../i18n/I18nContext';
import { occasions } from '../i18n/options';

function toDatetimeLocal(date) {
    const next = new Date(date);
    next.setMinutes(next.getMinutes() - next.getTimezoneOffset());
    return next.toISOString().slice(0, 16);
}

function defaultPlanTime() {
    return toDatetimeLocal(Date.now() + 3 * 60 * 60 * 1000);
}

function formatDateTime(value) {
    return new Date(value).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function countdownText(target, now) {
    const diff = new Date(target).getTime() - now;
    if (diff <= 0) return 'Đã đến giờ';
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (days > 0) return `${days} ngày ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function weatherText(weather) {
    if (!weather) return 'Đang chờ dự báo';
    const temp = Math.round(weather.feelsLike ?? weather.temp);
    return `${temp}°C · ${weather.displayDescription || weather.description || weather.main || 'dự báo thời tiết'}`;
}

function displayOccasion(option, plan) {
    const value = plan.customOccasion || plan.occasion;
    return option('occasion', value) || value || 'Dịp đã chọn';
}

function displayTitle(option, plan) {
    const title = plan.title || '';
    if (!title || /^Outfit\s+/i.test(title)) return `Outfit ${displayOccasion(option, plan)}`;
    return title;
}

export default function OutfitPlanner() {
    const { user, token, loading: authLoading } = useAuth();
    const { location } = useWeather();
    const { option } = useI18n();
    const [plans, setPlans] = useState([]);
    const [now, setNow] = useState(Date.now());
    const [title, setTitle] = useState('');
    const [scheduledAt, setScheduledAt] = useState(defaultPlanTime);
    const [occasion, setOccasion] = useState('Di choi');
    const [customOccasion, setCustomOccasion] = useState('');
    const [useFengShui, setUseFengShui] = useState(false);
    const [fengShuiGoal, setFengShuiGoal] = useState('can_bang');
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
    const finalOccasion = customOccasion.trim() || occasion;

    const fetchPlans = async (soft = false) => {
        if (!token) return;
        if (!soft) setLoading(true);
        setError('');
        try {
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/plans', { headers: authHeaders });
            setPlans(res.data.plans || []);
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tải kế hoạch outfit.');
        } finally {
            if (!soft) setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlans();
    }, [token]);

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        const hourly = setInterval(() => fetchPlans(true), 60 * 60 * 1000);
        return () => {
            clearInterval(timer);
            clearInterval(hourly);
        };
    }, [token]);

    if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    const createPlan = async () => {
        if (!scheduledAt || !finalOccasion) {
            setError('Hãy chọn thời gian và dịp cho kế hoạch.');
            return;
        }
        setCreating(true);
        setError('');
        setMessage('');
        try {
            const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/plans', {
                title,
                scheduledAt: new Date(scheduledAt).toISOString(),
                occasion,
                customOccasion: customOccasion.trim(),
                location,
                useFengShui,
                fengShuiGoal
            }, { headers: authHeaders });
            setPlans(prev => [res.data.plan, ...prev].sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)));
            setMessage(res.data.message || 'Đã tạo kế hoạch outfit.');
            setTitle('');
            setCustomOccasion('');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tạo kế hoạch outfit.');
        } finally {
            setCreating(false);
        }
    };

    const refreshPlan = async (id) => {
        setError('');
        try {
            const res = await axios.post(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/plans/${id}/refresh`, {}, { headers: authHeaders });
            setPlans(prev => prev.map(plan => plan._id === id ? res.data.plan : plan));
            setMessage('Đã cập nhật dự báo và outfit.');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể cập nhật kế hoạch.');
        }
    };

    const deletePlan = async (id) => {
        if (!window.confirm('Xoá kế hoạch outfit này?')) return;
        try {
            await axios.delete(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/plans/${id}`, { headers: authHeaders });
            setPlans(prev => prev.filter(plan => plan._id !== id));
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể xoá kế hoạch.');
        }
    };

    const renderPiece = (piece) => {
        if (!piece) return null;
        return (
            <div key={piece._id} className="rounded-2xl border border-white bg-white/85 p-3 shadow-sm">
                <div className="flex h-36 items-center justify-center rounded-xl bg-gradient-to-br from-pink-50 via-white to-cyan-50 p-2">
                    <img src={piece.image_url} alt={option('category', piece.category)} className="max-h-full max-w-full object-contain" />
                </div>
                <div className="mt-2 text-center">
                    <p className="text-sm font-black text-gray-950">{option('category', piece.category)}</p>
                    <p className="truncate text-xs font-bold text-gray-500">{option('style', piece.style)} · {option('colorFamily', piece.color_family)}</p>
                </div>
            </div>
        );
    };

    return (
        <div className="mx-auto max-w-[1240px] px-4 py-5">
            <header className="mb-4 rounded-3xl border border-white/80 bg-white/78 p-5 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <CalendarClock className="h-4 w-4" />
                            Kế hoạch outfit
                        </div>
                        <h1 className="mt-2 text-3xl font-black tracking-tight text-gray-950">Lên lịch mặc đẹp theo thời tiết</h1>
                        <p className="mt-1 max-w-3xl text-sm font-semibold text-gray-600">
                            Chọn dịp và thời điểm trong tương lai, hệ thống lấy dự báo gần thời điểm đó để tạo outfit. Khi mở trang lại, kế hoạch sẽ tự cập nhật nếu dự báo đã quá 1 giờ.
                        </p>
                    </div>
                    <button onClick={() => fetchPlans()} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-black text-pink-600 shadow-sm hover:bg-pink-50">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Làm mới
                    </button>
                </div>
            </header>

            {error && <div className="mb-3 rounded-2xl border border-red-100 bg-red-50 p-3 text-sm font-bold text-red-600">{error}</div>}
            {message && <div className="mb-3 rounded-2xl border border-cyan-100 bg-cyan-50 p-3 text-sm font-bold text-cyan-800">{message}</div>}

            <section className="fashion-panel mb-4 rounded-3xl p-4">
                <div className="grid gap-3 xl:grid-cols-[1.1fr_220px] xl:items-end">
                    <div className="grid gap-3 md:grid-cols-2">
                        <label className="block">
                            <span className="mb-1 block text-xs font-black uppercase tracking-wide text-gray-500">Tên kế hoạch</span>
                            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ví dụ: Họp lớp cuối tuần" className="fashion-input h-11 w-full rounded-2xl px-4 font-bold" />
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-black uppercase tracking-wide text-gray-500">Ngày giờ mặc</span>
                            <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="fashion-input h-11 w-full rounded-2xl px-4 font-bold" />
                        </label>
                        <label className="block md:col-span-2">
                            <span className="mb-1 block text-xs font-black uppercase tracking-wide text-gray-500">Dịp tuỳ chỉnh</span>
                            <input
                                value={customOccasion}
                                onChange={(e) => setCustomOccasion(e.target.value)}
                                placeholder="Ví dụ: 3 ngày nữa đi họp lớp, gặp khách hàng, đi biển..."
                                className="fashion-input h-11 w-full rounded-2xl px-4 font-bold"
                            />
                        </label>
                    </div>
                    <button onClick={createPlan} disabled={creating} className="fashion-button flex h-12 items-center justify-center gap-2 rounded-2xl px-5 font-black shadow-lg disabled:opacity-60">
                        {creating ? <Loader className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                        Tạo kế hoạch
                    </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                    {occasions.map(item => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setOccasion(item)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-black shadow-sm transition ${occasion === item ? 'border-gray-950 bg-gray-950 text-white' : 'border-pink-100 bg-white text-gray-700 hover:border-pink-200 hover:text-pink-600'}`}
                        >
                            {option('occasion', item)}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => setUseFengShui(prev => !prev)}
                        className={`rounded-full px-3 py-1.5 text-xs font-black shadow-sm transition ${useFengShui ? 'bg-pink-600 text-white' : 'bg-pink-50 text-pink-600'}`}
                    >
                        {useFengShui ? 'Đang bật phong thuỷ' : 'Thêm phong thuỷ'}
                    </button>
                    {useFengShui && (
                        <select value={fengShuiGoal} onChange={(e) => setFengShuiGoal(e.target.value)} className="h-8 rounded-full border border-pink-100 bg-white px-3 text-xs font-black text-gray-700">
                            <option value="can_bang">Cân bằng</option>
                            <option value="may_man">May mắn</option>
                            <option value="tu_tin">Tự tin</option>
                            <option value="tai_loc">Tài lộc</option>
                            <option value="tinh_cam">Tình cảm</option>
                        </select>
                    )}
                </div>
            </section>

            {loading ? (
                <div className="flex justify-center py-16"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>
            ) : plans.length === 0 ? (
                <section className="fashion-panel rounded-3xl p-12 text-center">
                    <CalendarClock className="mx-auto mb-4 h-14 w-14 text-pink-300" />
                    <h2 className="text-2xl font-black text-gray-950">Chưa có kế hoạch nào</h2>
                    <p className="mt-2 font-semibold text-gray-500">Tạo một kế hoạch để xem countdown, dự báo thời tiết và outfit phù hợp.</p>
                </section>
            ) : (
                <div className="grid gap-4">
                    {plans.map(plan => {
                        const outfit = plan.outfit || {};
                        const pieces = [outfit.top, outfit.bottom, outfit.shoes].filter(Boolean);
                        const occasionLabel = displayOccasion(option, plan);
                        return (
                            <article key={plan._id} className="fashion-panel rounded-3xl p-4">
                                <div className="mb-4 grid gap-3 lg:grid-cols-[1fr_auto] lg:items-start">
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-wide text-pink-500">{occasionLabel}</p>
                                        <h2 className="mt-1 text-2xl font-black text-gray-950">{displayTitle(option, plan)}</h2>
                                        <div className="mt-2 flex flex-wrap gap-2 text-sm font-black">
                                            <span className="rounded-full bg-gray-950 px-3 py-1.5 text-white">{countdownText(plan.scheduledAt, now)}</span>
                                            <span className="rounded-full bg-white px-3 py-1.5 text-gray-700 shadow-sm">{formatDateTime(plan.scheduledAt)}</span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-3 py-1.5 text-cyan-800">
                                                <CloudSun className="h-4 w-4" />
                                                {weatherText(plan.weather)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2 lg:justify-end">
                                        <a href={plan.calendarUrl} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center justify-center gap-2 rounded-2xl bg-gray-950 px-4 text-sm font-black text-white shadow-sm hover:bg-gray-800">
                                            <CalendarPlus className="h-4 w-4" />
                                            Google Calendar
                                        </a>
                                        <button onClick={() => refreshPlan(plan._id)} className="inline-flex h-10 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-black text-pink-600 shadow-sm hover:bg-pink-50">
                                            <RefreshCw className="h-4 w-4" />
                                            Cập nhật
                                        </button>
                                        <button onClick={() => deletePlan(plan._id)} className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-red-500 shadow-sm hover:bg-red-50">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
                                    <div className={`grid gap-3 ${pieces.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
                                        {pieces.map(renderPiece)}
                                    </div>
                                    <aside className="rounded-2xl border border-pink-100 bg-pink-50/60 p-4">
                                        <p className="text-xs font-black uppercase tracking-wide text-pink-500">Lý do gợi ý</p>
                                        <p className="mt-2 text-sm font-semibold leading-6 text-gray-700">{outfit.explanation || 'Outfit được chọn theo dịp, dự báo thời tiết và điểm phù hợp của từng món.'}</p>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-gray-700">Tổng {outfit.scores?.totalScore || 0}</span>
                                            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-gray-700">Thời tiết {outfit.scores?.weatherScore || 0}</span>
                                            {plan.fengShui?.enabled && <span className="rounded-full bg-gray-950 px-3 py-1.5 text-xs font-black text-white">Phong thuỷ {outfit.scores?.fengShuiScore || 0}</span>}
                                        </div>
                                    </aside>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
