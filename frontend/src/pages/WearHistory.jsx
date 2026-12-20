import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { CalendarCheck, Clock3, HeartPulse, History, Loader, RefreshCw, Sparkles, Trash2 } from 'lucide-react';

const API = 'https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api';

const categoryLabel = {
    Tops: 'Áo',
    Bottoms: 'Quần',
    Outerwear: 'Áo khoác',
    Dresses: 'Váy',
    Shoes: 'Giày',
    Accessories: 'Phụ kiện'
};

const occasionLabel = {
    'Hang ngay': 'Hằng ngày',
    'Cong so': 'Công sở',
    'Di choi': 'Đi chơi',
    'Hen ho': 'Hẹn hò',
    'Tiec tung': 'Tiệc tùng',
    'The thao': 'Thể thao'
};

function todayValue() {
    return new Date().toISOString().slice(0, 10);
}

function formatDate(value) {
    if (!value) return 'Chưa rõ';
    return new Date(value).toLocaleDateString('vi-VN');
}

function ItemImage({ item, selected, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`group relative overflow-hidden rounded-2xl border p-2 text-left transition-all ${selected ? 'border-pink-400 bg-pink-50 shadow-lg shadow-pink-200/40' : 'border-white/80 bg-white/80 hover:-translate-y-0.5 hover:bg-white'}`}
        >
            <div className="aspect-square overflow-hidden rounded-xl bg-gradient-to-br from-pink-50 to-cyan-50">
                <img src={item.image_url} alt={item.originalName} className="h-full w-full object-contain" />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate text-sm font-black text-gray-950">{categoryLabel[item.category] || item.category || 'Món đồ'}</span>
                <span className="rounded-full bg-pink-50 px-2 py-0.5 text-[11px] font-bold text-pink-600">{item.season === 'Ha' ? 'Hè' : item.season === 'Dong' ? 'Lạnh' : item.season === 'Thu' ? 'Mưa' : '4 mùa'}</span>
            </div>
            {selected && <span className="absolute right-3 top-3 rounded-full bg-pink-500 px-2 py-1 text-xs font-black text-white">Đã chọn</span>}
        </button>
    );
}

function StatCard({ icon: Icon, label, value, tone = 'white' }) {
    const dark = tone === 'dark';
    return (
        <div className={`${dark ? 'bg-gray-950 text-white' : 'bg-white/82 text-gray-950'} rounded-2xl border border-white/80 p-4 shadow-sm`}>
            <Icon className={`h-5 w-5 ${dark ? 'text-pink-200' : 'text-pink-500'}`} />
            <p className={`mt-3 text-xs font-black uppercase tracking-wide ${dark ? 'text-white/55' : 'text-gray-500'}`}>{label}</p>
            <p className="mt-1 text-2xl font-black">{value}</p>
        </div>
    );
}

export default function WearHistory() {
    const { user, token, loading: authLoading } = useAuth();
    const [items, setItems] = useState([]);
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]);
    const [form, setForm] = useState({ wornDate: todayValue(), occasion: 'Hang ngay', rating: 4, notes: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    const fetchData = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const [wardrobeRes, logsRes, statsRes] = await Promise.all([
                axios.get(`${API}/wardrobe`, { headers, params: { limit: 48 } }),
                axios.get(`${API}/wear-logs`, { headers }),
                axios.get(`${API}/wear-logs/stats`, { headers })
            ]);
            setItems(wardrobeRes.data.items || []);
            setLogs(logsRes.data.logs || []);
            setStats(statsRes.data || null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && token) fetchData();
    }, [user, token]);

    const toggleItem = (id) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
    };

    const createLog = async () => {
        if (selectedIds.length === 0) {
            setMessage('Hãy chọn ít nhất một món đồ đã mặc.');
            return;
        }
        setSaving(true);
        setMessage('');
        try {
            await axios.post(`${API}/wear-logs`, {
                itemIds: selectedIds,
                wornDate: form.wornDate,
                occasion: form.occasion,
                rating: form.rating,
                notes: form.notes
            }, { headers });
            setSelectedIds([]);
            setForm(prev => ({ ...prev, notes: '' }));
            setMessage('Đã ghi lịch sử mặc đồ. Tủ đồ sẽ dùng dữ liệu này để gợi ý và dọn tủ thông minh hơn.');
            await fetchData();
        } catch (error) {
            setMessage(error.response?.data?.error || 'Không ghi được lịch sử mặc đồ.');
        } finally {
            setSaving(false);
        }
    };

    const deleteLog = async (id) => {
        await axios.delete(`${API}/wear-logs/${id}`, { headers });
        fetchData();
    };

    if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;

    return (
        <div className="mx-auto max-w-[1180px] px-4 py-5">
            <header className="mb-4 rounded-3xl border border-white/80 bg-white/78 p-5 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <History className="h-4 w-4" />
                            Lịch sử mặc đồ
                        </div>
                        <h1 className="mt-2 text-3xl font-black text-gray-950">Hôm nay bạn mặc gì?</h1>
                        <p className="mt-1 max-w-3xl text-sm font-semibold text-gray-600">
                            Ghi lại outfit đã mặc để hệ thống biết món nào dùng nhiều, món nào lâu chưa mặc và dọn tủ chính xác hơn.
                        </p>
                    </div>
                    <button onClick={fetchData} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-black text-pink-600 shadow-sm">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Làm mới
                    </button>
                </div>
            </header>

            <div className="mb-4 grid gap-3 md:grid-cols-4">
                <StatCard icon={CalendarCheck} label="Lượt đã ghi" value={stats?.totalLogs || 0} tone="dark" />
                <StatCard icon={Sparkles} label="Món mặc nhiều" value={stats?.topItems?.[0]?.count || 0} />
                <StatCard icon={Clock3} label="Lâu chưa mặc" value={stats?.staleItems?.length || 0} />
                <StatCard icon={HeartPulse} label="Chưa từng mặc" value={stats?.neverWorn?.length || 0} />
            </div>

            {message && <div className="mb-4 rounded-2xl border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm font-bold text-cyan-800">{message}</div>}

            <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
                <div className="rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                    <div className="grid gap-3 md:grid-cols-[1fr_1fr_110px]">
                        <label>
                            <span className="mb-1 block text-xs font-black uppercase text-gray-500">Ngày mặc</span>
                            <input type="date" value={form.wornDate} onChange={e => setForm(prev => ({ ...prev, wornDate: e.target.value }))} className="fashion-input h-11 w-full rounded-2xl px-3 font-bold" />
                        </label>
                        <label>
                            <span className="mb-1 block text-xs font-black uppercase text-gray-500">Dịp mặc</span>
                            <select value={form.occasion} onChange={e => setForm(prev => ({ ...prev, occasion: e.target.value }))} className="fashion-input h-11 w-full rounded-2xl px-3 font-bold">
                                {Object.entries(occasionLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                            </select>
                        </label>
                        <label>
                            <span className="mb-1 block text-xs font-black uppercase text-gray-500">Điểm</span>
                            <select value={form.rating} onChange={e => setForm(prev => ({ ...prev, rating: Number(e.target.value) }))} className="fashion-input h-11 w-full rounded-2xl px-3 font-bold">
                                {[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value}/5</option>)}
                            </select>
                        </label>
                    </div>
                    <textarea value={form.notes} onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))} placeholder="Ghi chú nhanh: mặc đi đâu, cảm giác thế nào..." className="fashion-input mt-3 min-h-20 w-full rounded-2xl px-3 py-3 font-semibold" />
                    <div className="mt-4 flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-gray-500">{selectedIds.length} món đang chọn</p>
                        <button onClick={createLog} disabled={saving} className="fashion-button inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-black disabled:opacity-60">
                            <CalendarCheck className="h-5 w-5" />
                            {saving ? 'Đang ghi...' : 'Ghi đã mặc'}
                        </button>
                    </div>
                    <div className="mt-4 grid max-h-[520px] grid-cols-2 gap-3 overflow-y-auto pr-1 md:grid-cols-3 lg:grid-cols-4">
                        {items.map(item => (
                            <ItemImage key={item._id} item={item} selected={selectedIds.includes(item._id)} onClick={() => toggleItem(item._id)} />
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                        <h2 className="text-xl font-black text-gray-950">Gần đây</h2>
                        <div className="mt-3 space-y-3">
                            {(logs || []).slice(0, 6).map(log => (
                                <div key={log._id} className="rounded-2xl bg-white p-3 shadow-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="font-black text-gray-950">{occasionLabel[log.occasion] || log.occasion || 'Không rõ'}</p>
                                            <p className="text-sm font-bold text-gray-500">{formatDate(log.wornDate)} · {log.itemIds?.length || 0} món</p>
                                        </div>
                                        <button onClick={() => deleteLog(log._id)} className="rounded-full bg-red-50 p-2 text-red-500">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <div className="mt-3 flex gap-2 overflow-x-auto">
                                        {log.itemIds?.map(item => (
                                            <img key={item._id} src={item.image_url} alt="" className="h-16 w-16 rounded-xl bg-pink-50 object-contain" />
                                        ))}
                                    </div>
                                </div>
                            ))}
                            {logs.length === 0 && <p className="rounded-2xl border border-dashed border-gray-200 p-5 text-center font-bold text-gray-500">Chưa có lịch sử mặc đồ.</p>}
                        </div>
                    </div>

                    <div className="rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                        <h2 className="text-xl font-black text-gray-950">Món nên mặc lại</h2>
                        <p className="text-sm font-semibold text-gray-500">Ưu tiên các món lâu chưa mặc hoặc chưa từng dùng.</p>
                        <div className="mt-3 grid grid-cols-3 gap-2">
                            {(stats?.staleItems || []).slice(0, 6).map(entry => (
                                <div key={entry.item._id} className="rounded-2xl bg-white p-2 shadow-sm">
                                    <img src={entry.item.image_url} alt="" className="aspect-square w-full rounded-xl object-contain" />
                                    <p className="mt-1 truncate text-xs font-black text-gray-800">{categoryLabel[entry.item.category] || entry.item.category}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
