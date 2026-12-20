import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, BarChart3, Gauge, Loader, Palette, RefreshCw, Shirt, Sparkles, ThermometerSun } from 'lucide-react';

const API = 'https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api';

const labelMap = {
    Tops: 'Áo',
    Ao: 'Áo',
    Bottoms: 'Quần',
    Quan: 'Quần',
    Outerwear: 'Áo khoác',
    Khoac: 'Áo khoác',
    Dresses: 'Váy',
    Vay: 'Váy',
    Shoes: 'Giày',
    Giay: 'Giày',
    Accessories: 'Phụ kiện',
    'Trung tinh': 'Trung tính',
    'Sang mau': 'Sáng màu',
    'Toi mau': 'Tối màu',
    Pastel: 'Pastel',
    'Noi bat': 'Nổi bật',
    'Tuoi sang': 'Tươi sáng',
    Casual: 'Thường ngày',
    Minimalist: 'Tối giản',
    Formal: 'Trang trọng',
    Streetwear: 'Đường phố',
    Sporty: 'Thể thao',
    Classic: 'Cổ điển'
};

function pretty(value, fallback = '') {
    if (!value) return fallback;
    return labelMap[value] || value;
}

const scoreMeta = [
    { key: 'colorDiversity', label: 'Đa dạng màu', icon: Palette, hint: 'Màu trung tính, màu nhấn và độ lệch màu chủ đạo.' },
    { key: 'categoryBalance', label: 'Cân bằng món', icon: Shirt, hint: 'Tỷ lệ áo, quần, giày và áo khoác cơ bản.' },
    { key: 'styleFit', label: 'Hợp phong cách', icon: Sparkles, hint: 'Mức bám với hồ sơ style và màu yêu thích.' },
    { key: 'weatherReadiness', label: 'Sẵn sàng thời tiết', icon: ThermometerSun, hint: 'Đồ nóng, mưa/lạnh và món bốn mùa.' },
    { key: 'duplication', label: 'Ít trùng lặp', icon: AlertCircle, hint: 'Nhóm món quá giống nhau càng ít thì điểm càng cao.' }
];

function tone(score) {
    if (score >= 82) return 'text-emerald-600 bg-emerald-50';
    if (score >= 65) return 'text-amber-700 bg-amber-50';
    return 'text-red-600 bg-red-50';
}

function ScoreCard({ item, score }) {
    const Icon = item.icon;
    return (
        <article className="rounded-3xl border border-white/80 bg-white/84 p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-pink-500">
                        <Icon className="h-6 w-6" />
                    </span>
                    <div>
                        <h3 className="text-lg font-black text-gray-950">{item.label}</h3>
                        <p className="mt-1 text-xs font-semibold leading-5 text-gray-500">{item.hint}</p>
                    </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-black ${tone(score)}`}>{score}</span>
            </div>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-gradient-to-r from-pink-500 via-violet-500 to-cyan-400" style={{ width: `${score}%` }} />
            </div>
        </article>
    );
}

function MiniBar({ label, count, max }) {
    const width = max ? Math.max(12, Math.round((count / max) * 100)) : 0;
    return (
        <div>
            <div className="mb-1 flex items-center justify-between text-sm font-bold text-gray-600">
                <span>{pretty(label, 'Chưa rõ')}</span>
                <span>{count}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-gray-950" style={{ width: `${width}%` }} />
            </div>
        </div>
    );
}

export default function WardrobeReport() {
    const { user, token, loading: authLoading } = useAuth();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    const fetchReport = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const res = await axios.get(`${API}/wardrobe/report`, { headers });
            setReport(res.data.report);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && token) fetchReport();
    }, [user, token]);

    if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;

    const maxCategory = Math.max(1, ...(report?.topCategories || []).map(item => item.count));

    return (
        <div className="mx-auto max-w-[1260px] px-4 py-5">
            <header className="mb-4 rounded-3xl border border-white/80 bg-white/78 p-5 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <Gauge className="h-4 w-4" />
                            Báo cáo tủ đồ
                        </div>
                        <h1 className="mt-2 text-3xl font-black text-gray-950">Chấm điểm tủ đồ tổng thể</h1>
                        <p className="mt-1 max-w-3xl text-sm font-semibold text-gray-600">
                            Phân tích màu sắc, nhóm món, phong cách cá nhân, thời tiết và độ trùng lặp để biết tủ đồ đang mạnh yếu ở đâu.
                        </p>
                    </div>
                    <button onClick={fetchReport} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-black text-pink-600 shadow-sm">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Làm mới
                    </button>
                </div>
            </header>

            {loading ? (
                <div className="flex justify-center py-20"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>
            ) : !report ? (
                <div className="rounded-3xl border border-white/80 bg-white/82 py-16 text-center font-bold text-gray-500">Chưa có dữ liệu báo cáo.</div>
            ) : (
                <div className="space-y-4">
                    <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
                        <div className="rounded-3xl border border-white/80 bg-gray-950 p-6 text-white shadow-xl shadow-gray-950/10">
                            <p className="text-sm font-black uppercase tracking-wide text-pink-300">Điểm tổng thể</p>
                            <div className="mt-4 flex items-end gap-3">
                                <span className="text-7xl font-black leading-none">{report.totalScore}</span>
                                <span className="pb-2 text-lg font-black text-white/50">/100</span>
                            </div>
                            <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
                                <div className="h-full rounded-full bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-300" style={{ width: `${report.totalScore}%` }} />
                            </div>
                            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                                <div className="rounded-2xl bg-white/8 p-3">
                                    <p className="font-bold text-white/55">Tổng món</p>
                                    <p className="mt-1 text-2xl font-black">{report.counts.total}</p>
                                </div>
                                <div className="rounded-2xl bg-white/8 p-3">
                                    <p className="font-bold text-white/55">Yêu thích</p>
                                    <p className="mt-1 text-2xl font-black">{report.counts.favorites}</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                            {scoreMeta.map(item => (
                                <ScoreCard key={item.key} item={item} score={report.scores[item.key] || 0} />
                            ))}
                        </div>
                    </section>

                    <section className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
                        <div className="rounded-3xl border border-white/80 bg-white/82 p-5 shadow-sm backdrop-blur">
                            <div className="mb-4 flex items-center gap-2">
                                <BarChart3 className="h-5 w-5 text-pink-500" />
                                <h2 className="text-xl font-black text-gray-950">Cấu trúc tủ đồ</h2>
                            </div>
                            <div className="space-y-4">
                                {(report.topCategories || []).map(item => <MiniBar key={item.name} label={item.name} count={item.count} max={maxCategory} />)}
                            </div>
                            <div className="mt-5 flex flex-wrap gap-2">
                                {(report.topColors || []).map(item => (
                                    <span key={item.name} className="rounded-full bg-pink-50 px-3 py-1 text-sm font-black text-pink-600">{pretty(item.name, 'Chưa rõ')} · {item.count}</span>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-3xl border border-white/80 bg-white/82 p-5 shadow-sm backdrop-blur">
                            <h2 className="text-xl font-black text-gray-950">Gợi ý cải thiện</h2>
                            <div className="mt-4 grid gap-3 md:grid-cols-2">
                                {(report.suggestions || []).map((item, index) => (
                                    <div key={`${item}-${index}`} className="rounded-2xl bg-pink-50/70 p-4 text-sm font-bold leading-6 text-gray-700">
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section className="rounded-3xl border border-white/80 bg-white/82 p-5 shadow-sm backdrop-blur">
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                            <div>
                                <p className="text-xs font-black uppercase tracking-wide text-pink-500">Phát hiện trùng lặp</p>
                                <h2 className="text-2xl font-black text-gray-950">Nhóm món nên xem lại</h2>
                            </div>
                            <span className="rounded-full bg-gray-950 px-4 py-2 text-sm font-black text-white">{report.duplicateGroups?.length || 0} nhóm</span>
                        </div>
                        {(report.duplicateGroups || []).length === 0 ? (
                            <div className="mt-4 rounded-3xl border border-dashed border-gray-200 py-12 text-center text-sm font-bold text-gray-500">
                                Chưa thấy nhóm đồ trùng đáng kể. Tủ đồ khá gọn.
                            </div>
                        ) : (
                            <div className="mt-4 grid gap-4 lg:grid-cols-2">
                                {report.duplicateGroups.map(group => (
                                    <article key={group.title} className="rounded-3xl border border-gray-100 bg-white p-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <h3 className="text-lg font-black text-gray-950">{group.title}</h3>
                                            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">{group.count} món</span>
                                        </div>
                                        <div className="mt-3 grid grid-cols-4 gap-2">
                                            {group.items.slice(0, 4).map(item => (
                                                <div key={item._id} className="aspect-square overflow-hidden rounded-2xl bg-gray-50">
                                                    <img src={item.image_url} alt={pretty(item.category, 'Món đồ')} className="h-full w-full object-contain p-2" />
                                                </div>
                                            ))}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            )}
        </div>
    );
}
