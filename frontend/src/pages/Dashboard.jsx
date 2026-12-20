import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, BarChart3, Camera, Loader, Palette, Shirt, Sparkles, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { useWeather } from '../context/WeatherContext';

function MetricCard({ label, value, icon: Icon, accent = 'text-pink-500' }) {
    return (
        <div className="dashboard-metric rounded-2xl border border-white/80 bg-white/78 px-4 py-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-black uppercase tracking-wide text-gray-500">{label}</p>
                <Icon className={`h-5 w-5 ${accent}`} />
            </div>
            <p className="text-2xl font-black text-gray-950">{value}</p>
        </div>
    );
}

export default function Dashboard() {
    const { user, token, loading } = useAuth();
    const { t, option } = useI18n();
    const { weather, location } = useWeather();
    const [analytics, setAnalytics] = useState(null);
    const [analyticsLoading, setAnalyticsLoading] = useState(true);

    const fetchAnalytics = async () => {
        if (!token) return;
        setAnalyticsLoading(true);
        try {
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/wardrobe/analytics', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAnalytics(res.data.analytics);
        } catch (error) {
            console.error('Analytics load error:', error);
        } finally {
            setAnalyticsLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, [token]);

    const topCategory = useMemo(() => analytics?.topCategories?.[0], [analytics]);
    const topStyle = useMemo(() => analytics?.topStyles?.[0], [analytics]);
    const topColor = useMemo(() => analytics?.topColors?.[0], [analytics]);
    const mainSuggestion = analytics?.suggestions?.[0];
    const readinessScore = analytics?.readinessScore || 0;

    if (loading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    return (
        <div className="dashboard-page mx-auto max-w-[1180px] px-4 py-5 font-sans">
            <header className="dashboard-hero mb-4 overflow-hidden rounded-3xl border border-white/80 bg-white/78 p-5 shadow-sm backdrop-blur">
                <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                    <div>
                        <div className="mb-3 inline-flex rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600 shadow-sm">Styled dashboard</div>
                        <h1 className="text-3xl font-black tracking-tight text-gray-950 md:text-4xl">{t('dashboard.title', { name: user.name })}</h1>
                        <p className="mt-2 max-w-2xl text-sm font-semibold text-gray-600">{t('dashboard.subtitle')}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            <Link to="/recommendation" className="fashion-button inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-black">
                                <Sparkles className="h-5 w-5" /> Tạo outfit
                            </Link>
                            <Link to="/add-item" className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-black text-gray-800 shadow-sm hover:bg-pink-50">
                                <Camera className="h-5 w-5 text-pink-500" /> Thêm đồ
                            </Link>
                        </div>
                    </div>

                    <div className="rounded-3xl bg-gray-950 p-5 text-white shadow-xl">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-black uppercase tracking-wide text-white/50">Độ sẵn sàng</p>
                                <p className="mt-2 text-5xl font-black">{readinessScore}</p>
                                <p className="mt-2 text-sm font-semibold text-white/70">Tủ đồ càng đủ metadata, màu và nhóm đồ thì gợi ý càng chính xác.</p>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                                <Shirt className="h-6 w-6 text-pink-200" />
                            </div>
                        </div>
                        <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full rounded-full bg-gradient-to-r from-pink-500 via-violet-500 to-cyan-400" style={{ width: `${readinessScore}%` }} />
                        </div>
                    </div>
                </div>
            </header>

            {analyticsLoading && !analytics ? (
                <div className="fashion-card rounded-3xl p-10 text-center">
                    <Loader className="mx-auto h-8 w-8 animate-spin text-pink-500" />
                </div>
            ) : (
                <main className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
                    <section className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <MetricCard label="Nhóm chính" value={topCategory ? option('category', topCategory.name) : '-'} icon={Shirt} />
                            <MetricCard label="Phong cách" value={topStyle ? option('style', topStyle.name) : '-'} icon={Star} accent="text-violet-500" />
                            <MetricCard label="Màu chủ đạo" value={topColor ? option('colorFamily', topColor.name) : '-'} icon={Palette} accent="text-cyan-500" />
                        </div>

                        <div className="fashion-panel rounded-3xl p-5">
                            <div className="mb-3 flex items-center gap-2">
                                <BarChart3 className="h-5 w-5 text-pink-500" />
                                <h2 className="text-lg font-black text-gray-950">Việc nên làm tiếp theo</h2>
                            </div>
                            {mainSuggestion ? (
                                <div className="rounded-2xl bg-white/75 p-4 shadow-sm">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="font-black text-gray-950">{mainSuggestion.title}</p>
                                            <p className="mt-1 text-sm font-semibold text-gray-500">{mainSuggestion.reason}</p>
                                        </div>
                                        <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">{mainSuggestion.priority}</span>
                                    </div>
                                </div>
                            ) : (
                                <p className="rounded-2xl bg-white/75 p-4 text-sm font-semibold text-gray-500">Tủ đồ đang ổn. Hãy thử tạo outfit theo thời tiết hôm nay.</p>
                            )}
                        </div>
                    </section>

                    <section className="fashion-panel rounded-3xl p-5">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <p className="text-xs font-black uppercase tracking-wide text-gray-500">Ngữ cảnh hôm nay</p>
                                <h2 className="mt-1 text-2xl font-black text-gray-950">{location.label}{weather ? `, ${Math.round(weather.feelsLike ?? weather.temp)}°C` : ''}</h2>
                                <p className="mt-1 text-sm font-semibold text-gray-500">{weather?.description || 'Thời tiết sẽ tự đồng bộ khi OpenWeather khả dụng.'}</p>
                            </div>
                            <Link to="/recommendation" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gray-950 px-5 py-3 text-sm font-black text-white shadow-lg hover:bg-gray-800">
                                Gợi ý theo thời tiết <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Link to="/wardrobe" className="rounded-2xl bg-white/76 p-4 shadow-sm transition-transform hover:-translate-y-0.5">
                                <p className="text-sm font-black text-gray-950">Xem tủ đồ</p>
                                <p className="mt-1 text-xs font-semibold text-gray-500">Lọc, sửa metadata và đánh dấu yêu thích.</p>
                            </Link>
                            <Link to="/cleanup" className="rounded-2xl bg-white/76 p-4 shadow-sm transition-transform hover:-translate-y-0.5">
                                <p className="text-sm font-black text-gray-950">Dọn tủ nhẹ</p>
                                <p className="mt-1 text-xs font-semibold text-gray-500">Tìm món thiếu metadata hoặc nhóm đồ trùng.</p>
                            </Link>
                        </div>
                    </section>
                </main>
            )}
        </div>
    );
}
