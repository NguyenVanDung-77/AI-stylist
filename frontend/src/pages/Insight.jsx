import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AlertTriangle, BarChart3, Lightbulb, Loader, RefreshCw, ShoppingBag, Sparkles, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api';

const toneClasses = {
    pink: 'bg-pink-50 text-pink-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-600',
    emerald: 'bg-emerald-50 text-emerald-700',
    cyan: 'bg-cyan-50 text-cyan-700'
};

function Stat({ label, value, hint }) {
    return (
        <div className="rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
            <p className="text-xs font-black uppercase tracking-wide text-gray-500">{label}</p>
            <p className="mt-2 text-3xl font-black text-gray-950">{value}</p>
            {hint && <p className="mt-1 text-sm font-bold text-gray-500">{hint}</p>}
        </div>
    );
}

function BarList({ title, items }) {
    const max = Math.max(...items.map(item => item.count), 1);
    return (
        <div className="rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-black text-gray-950">
                <BarChart3 className="h-5 w-5 text-pink-500" />
                {title}
            </h3>
            <div className="space-y-3">
                {items.length === 0 ? (
                    <p className="text-sm font-bold text-gray-400">Chưa có dữ liệu.</p>
                ) : items.map(item => (
                    <div key={item.name}>
                        <div className="mb-1 flex items-center justify-between text-sm font-black text-gray-700">
                            <span>{item.label}</span>
                            <span>{item.count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                            <div className="h-full rounded-full bg-gradient-to-r from-pink-500 via-violet-500 to-cyan-400" style={{ width: `${Math.max(12, (item.count / max) * 100)}%` }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function Insight() {
    const { user, token, loading: authLoading } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    const fetchInsights = async () => {
        if (!token) return;
        setLoading(true);
        setError('');
        try {
            const res = await axios.get(`${API}/insights`, { headers });
            setData(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tải insight cá nhân.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && token) fetchInsights();
    }, [user, token]);

    if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;

    const summary = data?.summary || {};

    return (
        <div className="mx-auto max-w-[1260px] px-4 py-5">
            <header className="mb-4 rounded-3xl border border-white/80 bg-white/78 p-5 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <Lightbulb className="h-4 w-4" />
                            Insight
                        </div>
                        <h1 className="mt-2 text-3xl font-black text-gray-950 lg:text-4xl">Phân tích cá nhân</h1>
                        <p className="mt-1 max-w-3xl text-sm font-semibold text-gray-600">
                            Tóm tắt thói quen mặc đồ, khoảng trống tủ đồ và gợi ý nên thử trong tuần này.
                        </p>
                    </div>
                    <button onClick={fetchInsights} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-black text-pink-600 shadow-sm">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Làm mới
                    </button>
                </div>
            </header>

            {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-bold text-red-600">{error}</div>}

            {loading ? (
                <div className="flex min-h-[360px] items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>
            ) : (
                <>
                    <section className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                        <Stat label="Tổng món" value={summary.totalItems || 0} hint="Đang quản lý" />
                        <Stat label="Đã ghi lịch mặc" value={summary.wearLogs || 0} hint="Lượt mặc gần đây" />
                        <Stat label="Chưa từng mặc" value={`${summary.unusedRatio || 0}%`} hint={`${summary.unusedItems || 0} món cần xem lại`} />
                        <Stat label="Cần mua" value={summary.openWishlist || 0} hint={summary.missingShoes ? 'Đang thiếu giày' : 'Danh sách đang mở'} />
                    </section>

                    <section className="mb-4 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
                        <div className="rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h2 className="flex items-center gap-2 text-2xl font-black text-gray-950">
                                    <Sparkles className="h-6 w-6 text-pink-500" />
                                    Điều đáng chú ý
                                </h2>
                                <Link to="/wishlist" className="rounded-full bg-gray-950 px-4 py-2 text-sm font-black text-white">Cần mua</Link>
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                {(data?.insights || []).map(item => (
                                    <article key={`${item.type}-${item.title}`} className="rounded-2xl border border-white/80 bg-white/74 p-4 shadow-sm">
                                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-black ${toneClasses[item.tone] || toneClasses.pink}`}>{item.type}</span>
                                        <h3 className="mt-3 text-lg font-black text-gray-950">{item.title}</h3>
                                        <p className="mt-2 text-sm font-semibold leading-6 text-gray-600">{item.detail}</p>
                                    </article>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-3xl border border-white/80 bg-gray-950 p-5 text-white shadow-xl shadow-gray-950/10">
                            <div className="mb-4 flex items-center gap-2">
                                <TrendingUp className="h-5 w-5 text-pink-300" />
                                <h2 className="text-2xl font-black">Gợi ý tuần này</h2>
                            </div>
                            <div className="space-y-3">
                                {(data?.weeklySuggestions || []).map((item, index) => (
                                    <div key={item} className="rounded-2xl bg-white/10 p-4">
                                        <p className="text-xs font-black text-pink-200">0{index + 1}</p>
                                        <p className="mt-1 text-base font-bold leading-7">{item}</p>
                                    </div>
                                ))}
                            </div>
                            {summary.missingShoes && (
                                <Link to="/wishlist" className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 font-black text-gray-950">
                                    <ShoppingBag className="h-5 w-5 text-pink-500" />
                                    Xem gợi ý mua giày
                                </Link>
                            )}
                        </div>
                    </section>

                    <section className="grid gap-4 xl:grid-cols-2">
                        <BarList title="Màu trong tủ" items={data?.charts?.colors || []} />
                        <BarList title="Phong cách trong tủ" items={data?.charts?.styles || []} />
                        <BarList title="Theo mùa" items={data?.charts?.seasons || []} />
                        <BarList title="Cấu trúc loại đồ" items={data?.charts?.categories || []} />
                    </section>

                    {(data?.wishlist || []).length > 0 && (
                        <section className="mt-4 rounded-3xl border border-amber-100 bg-amber-50/80 p-4 shadow-sm">
                            <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-gray-950">
                                <AlertTriangle className="h-5 w-5 text-amber-600" />
                                Món nên cân nhắc mua
                            </h2>
                            <div className="flex flex-wrap gap-2">
                                {data.wishlist.slice(0, 8).map(item => (
                                    <span key={item._id} className="rounded-full bg-white px-4 py-2 text-sm font-black text-amber-700 shadow-sm">{item.title}</span>
                                ))}
                            </div>
                        </section>
                    )}
                </>
            )}
        </div>
    );
}
