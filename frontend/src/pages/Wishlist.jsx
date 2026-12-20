import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
    AlertCircle,
    Bot,
    CheckCircle2,
    Loader,
    RefreshCw,
    ShoppingBag,
    SlidersHorizontal,
    Sparkles,
    Target,
    Trash2,
    XCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api';

const categories = [
    ['Tops', 'Áo'],
    ['Bottoms', 'Quần'],
    ['Outerwear', 'Áo khoác'],
    ['Dresses', 'Váy'],
    ['Shoes', 'Giày'],
    ['Accessories', 'Phụ kiện']
];

const colors = [
    ['Trung tinh', 'Trung tính'],
    ['Sang mau', 'Sáng màu'],
    ['Toi mau', 'Tối màu'],
    ['Pastel', 'Pastel'],
    ['Noi bat', 'Nổi bật']
];

const seasons = [
    ['Bon mua', 'Bốn mùa'],
    ['Ha', 'Hè'],
    ['Thu', 'Mưa/thu'],
    ['Dong', 'Lạnh']
];

const goalOptions = [
    ['balanced', 'Tủ đồ cân bằng', 'Bổ sung món nền tảng để phối được nhiều outfit hơn.'],
    ['work_more', 'Đi làm nhiều hơn', 'Ưu tiên áo/quần lịch sự, màu trung tính, dễ gặp khách.'],
    ['weekend', 'Đi chơi cuối tuần', 'Ưu tiên món thoải mái, lên hình ổn, không quá nghiêm túc.'],
    ['beach_trip', 'Du lịch biển', 'Ưu tiên đồ thoáng, short, sáng màu và dễ xếp vali.'],
    ['sport', 'Thể thao', 'Ưu tiên món co giãn, nhẹ, thoát mồ hôi.'],
    ['party', 'Tiệc tùng/sự kiện', 'Ưu tiên món chỉn chu, có điểm nhấn vừa đủ.'],
    ['travel_light', 'Du lịch gọn vali', 'Ưu tiên món đa dụng, ít nhăn, phối lặp tốt.']
];

const priorities = {
    high: { label: 'Nên mua trước', className: 'bg-red-50 text-red-600' },
    medium: { label: 'Cân nhắc', className: 'bg-amber-50 text-amber-700' },
    low: { label: 'Để sau', className: 'bg-cyan-50 text-cyan-700' }
};

function labelOf(list, value) {
    return list.find(item => item[0] === value)?.[1] || value;
}

const goalValues = new Set(goalOptions.map(([value]) => value));

function normalizeGoalQuery(value) {
    return goalValues.has(value) ? value : 'balanced';
}

function normalizeModeQuery(value) {
    return value === 'rule' ? 'rule' : 'ai';
}

function normalizeDetailQuery(value) {
    return ['football', 'running', 'gym'].includes(value) ? value : '';
}

const detailLabels = {
    football: 'Đá bóng',
    running: 'Chạy bộ',
    gym: 'Gym'
};

const sportDetailOptions = [
    ['football', 'Đá bóng', 'Giày đá bóng/futsal, áo thoát mồ hôi và short chuyên vận động.'],
    ['running', 'Chạy bộ', 'Giày chạy, áo thoáng và quần nhẹ.'],
    ['gym', 'Gym', 'Đồ co giãn, thấm hút tốt và giày training.']
];

function WishlistCard({ item, onStatus, onDelete }) {
    const priority = priorities[item.priority] || priorities.medium;
    const done = item.status === 'bought';
    const dismissed = item.status === 'dismissed';

    return (
        <article className={`rounded-3xl border border-white/80 bg-white/88 p-4 shadow-sm backdrop-blur ${done || dismissed ? 'opacity-70' : ''}`}>
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-black ${priority.className}`}>
                        {priority.label}
                    </span>
                    <h3 className="mt-3 text-xl font-black leading-tight text-gray-950">{item.title}</h3>
                    <p className="mt-1 text-sm font-bold text-gray-500">
                        {labelOf(categories, item.category)} · {labelOf(colors, item.color_family)} · {labelOf(seasons, item.season)}
                    </p>
                </div>
                <ShoppingBag className="h-6 w-6 shrink-0 text-pink-500" />
            </div>

            {item.reason && (
                <p className="mt-3 text-sm font-semibold leading-6 text-gray-600">
                    {item.reason}
                </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => onStatus(item._id, 'bought')} className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm font-black text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Đã mua
                </button>
                <button onClick={() => onStatus(item._id, 'dismissed')} className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-2 text-sm font-black text-gray-700">
                    <XCircle className="h-4 w-4" />
                    Bỏ qua
                </button>
                <button onClick={() => onDelete(item._id)} className="ml-auto inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-2 text-sm font-black text-red-600">
                    <Trash2 className="h-4 w-4" />
                    Xóa
                </button>
            </div>
        </article>
    );
}

function SuggestionCard({ item, onAdd }) {
    const priority = priorities[item.priority] || priorities.medium;

    return (
        <article className="flex h-full flex-col rounded-3xl border border-pink-100 bg-white/88 p-4 shadow-sm backdrop-blur transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-black ${priority.className}`}>
                        {priority.label}
                    </span>
                    <h3 className="mt-3 text-xl font-black leading-tight text-gray-950">{item.title}</h3>
                </div>
                <Sparkles className="h-6 w-6 shrink-0 text-pink-500" />
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs font-black">
                <span className="rounded-full bg-pink-50 px-3 py-1 text-pink-600">{item.match || 'Dễ phối'}</span>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">{labelOf(categories, item.category)}</span>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">{labelOf(colors, item.color_family)}</span>
            </div>

            {item.missingSignal && (
                <p className="mt-3 rounded-2xl bg-amber-50 px-3 py-2 text-sm font-black text-amber-800">
                    {item.missingSignal}
                </p>
            )}

            <p className="mt-3 flex-1 text-sm font-semibold leading-6 text-gray-600">
                {item.reason}
            </p>

            <button onClick={() => onAdd(item)} className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-gray-950 px-4 text-sm font-black text-white transition-all hover:-translate-y-0.5">
                <ShoppingBag className="h-4 w-4" />
                Thêm vào cần mua
            </button>
        </article>
    );
}

export default function Wishlist() {
    const { user, token, loading: authLoading } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const queryGoal = searchParams.get('goal');
    const queryMode = searchParams.get('mode');
    const queryDetail = searchParams.get('detail');
    const initialGoal = normalizeGoalQuery(queryGoal);
    const initialMode = normalizeModeQuery(queryMode);
    const initialDetail = normalizeDetailQuery(queryDetail);
    const [items, setItems] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [analysis, setAnalysis] = useState(null);
    const [status, setStatus] = useState('open');
    const [selectedGoal, setSelectedGoal] = useState(initialGoal);
    const [selectedDetail, setSelectedDetail] = useState(initialDetail);
    const [suggestionMode, setSuggestionMode] = useState(initialMode);
    const [suggestionSource, setSuggestionSource] = useState('ai');
    const [fallbackNotice, setFallbackNotice] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    const syncQuerySelection = useCallback((goal, detail = selectedDetail, mode = suggestionMode) => {
        const params = new URLSearchParams(searchParams);
        params.set('goal', goal);
        params.set('mode', mode);
        if (detail) params.set('detail', detail);
        else params.delete('detail');
        setSearchParams(params, { replace: true });
    }, [searchParams, selectedDetail, setSearchParams, suggestionMode]);

    useEffect(() => {
        setSelectedGoal(normalizeGoalQuery(queryGoal));
        setSelectedDetail(normalizeDetailQuery(queryDetail));
        setSuggestionMode(normalizeModeQuery(queryMode));
        setMessage('');
        setError('');
        setFallbackNotice('');
    }, [queryGoal, queryMode, queryDetail]);

    const fetchData = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        setError('');

        try {
            const [listRes, suggestRes] = await Promise.all([
                axios.get(`${API}/wishlist`, { headers, params: { status } }),
                axios.get(`${API}/wishlist/suggestions`, { headers, params: { goal: selectedGoal, detail: selectedDetail, mode: suggestionMode } })
            ]);
            setItems(listRes.data.items || []);
            setSuggestions(suggestRes.data.suggestions || []);
            setAnalysis(suggestRes.data.analysis || null);
            setSuggestionSource(suggestRes.data.source || suggestionMode);
            setFallbackNotice(suggestRes.data.fallback ? (suggestRes.data.aiError || 'AI chưa khả dụng, hệ thống đang dùng rule fallback.') : '');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tải danh sách cần mua.');
        } finally {
            setLoading(false);
        }
    }, [headers, selectedGoal, selectedDetail, status, suggestionMode, token]);

    useEffect(() => {
        if (user && token) fetchData();
    }, [fetchData, token, user]);

    const addSuggestion = async (payload) => {
        if (!payload?.title?.trim()) return;
        setSaving(true);
        setMessage('');
        setError('');

        try {
            const source = suggestionSource === 'ai' ? 'ai' : 'wardrobe_gap';
            await axios.post(`${API}/wishlist`, { ...payload, source }, { headers });
            setMessage('Đã thêm món gợi ý vào danh sách cần mua.');
            await fetchData();
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể thêm món cần mua.');
        } finally {
            setSaving(false);
        }
    };

    const importSuggestions = async () => {
        setSaving(true);
        setMessage('');
        setError('');

        try {
            const res = await axios.post(`${API}/wishlist/suggestions/import`, { goal: selectedGoal, detail: selectedDetail, mode: suggestionMode }, { headers });
            setMessage(res.data.message || 'Đã thêm gợi ý cần mua.');
            await fetchData();
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể thêm tất cả gợi ý.');
        } finally {
            setSaving(false);
        }
    };

    const updateStatus = async (id, nextStatus) => {
        await axios.put(`${API}/wishlist/${id}`, { status: nextStatus }, { headers });
        fetchData();
    };

    const deleteItem = async (id) => {
        await axios.delete(`${API}/wishlist/${id}`, { headers });
        fetchData();
    };

    if (authLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader className="h-10 w-10 animate-spin text-pink-500" />
            </div>
        );
    }
    if (!user) return <Navigate to="/login" replace />;

    const selectedGoalLabel = goalOptions.find(goal => goal[0] === selectedGoal)?.[1] || 'Tủ đồ cân bằng';
    const sourceLabel = suggestionSource === 'ai'
        ? 'AI chuyên gia'
        : suggestionSource === 'rule_fallback'
            ? 'Rule fallback'
            : 'Rule hệ thống';

    return (
        <div className="mx-auto max-w-[1180px] px-4 py-5">
            <header className="mb-4 rounded-3xl border border-white/80 bg-white/78 p-5 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <ShoppingBag className="h-4 w-4" />
                            Cần mua
                        </div>
                        <h1 className="mt-2 text-3xl font-black text-gray-950">Phân tích món nên mua</h1>
                        <p className="mt-1 max-w-3xl text-sm font-semibold text-gray-600">
                            Hệ thống xem tủ đồ hiện tại, so với mục tiêu mặc đồ của bạn, rồi đề xuất vài món nên mua ngoài đời. Mua xong bạn chỉ cần upload món đó vào tủ đồ như bình thường.
                        </p>
                    </div>
                    <button onClick={fetchData} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-black text-pink-600 shadow-sm">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Làm mới
                    </button>
                </div>
            </header>

            {message && <div className="mb-4 rounded-2xl border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm font-bold text-cyan-800">{message}</div>}
            {error && <div className="mb-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div>}

            <section className="mb-4 rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-pink-500" />
                    <h2 className="text-xl font-black text-gray-950">Bạn muốn mua đồ để phục vụ mục tiêu nào?</h2>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                    {goalOptions.map(([value, label, description]) => {
                        const active = selectedGoal === value;
                        return (
                            <button
                                key={value}
                                type="button"
                                onClick={() => {
                                    const nextDetail = value === 'sport' ? selectedDetail : '';
                                    setSelectedGoal(value);
                                    setSelectedDetail(nextDetail);
                                    setMessage('');
                                    setError('');
                                    syncQuerySelection(value, nextDetail);
                                }}
                                className={`rounded-3xl border p-4 text-left transition-all hover:-translate-y-0.5 ${
                                    active
                                        ? 'border-gray-950 bg-gray-950 text-white shadow-lg'
                                        : 'border-white/80 bg-white/80 text-gray-900 shadow-sm hover:border-pink-200'
                                }`}
                            >
                                <span className={`text-sm font-black ${active ? 'text-pink-200' : 'text-pink-600'}`}>
                                    {label}
                                </span>
                                <p className={`mt-2 text-xs font-semibold leading-5 ${active ? 'text-white/72' : 'text-gray-500'}`}>
                                    {description}
                                </p>
                            </button>
                        );
                    })}
                </div>

                {selectedGoal === 'sport' && (
                    <div className="mt-4 rounded-3xl border border-pink-100 bg-pink-50/60 p-3">
                        <p className="text-sm font-black text-gray-950">Chi tiết thể thao</p>
                        <div className="mt-3 grid gap-2 md:grid-cols-3">
                            {sportDetailOptions.map(([value, label, description]) => {
                                const active = selectedDetail === value;
                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => {
                                            const nextDetail = active ? '' : value;
                                            setSelectedDetail(nextDetail);
                                            setMessage('');
                                            setError('');
                                            setFallbackNotice('');
                                            syncQuerySelection(selectedGoal, nextDetail);
                                        }}
                                        className={`rounded-2xl border px-4 py-3 text-left transition-all hover:-translate-y-0.5 ${
                                            active
                                                ? 'border-gray-950 bg-gray-950 text-white shadow-lg'
                                                : 'border-white bg-white text-gray-900 shadow-sm hover:border-pink-200'
                                        }`}
                                    >
                                        <span className={`text-sm font-black ${active ? 'text-pink-200' : 'text-pink-600'}`}>
                                            {label}
                                        </span>
                                        <span className={`mt-1 block text-xs font-semibold leading-5 ${active ? 'text-white/72' : 'text-gray-500'}`}>
                                            {description}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="mt-4 rounded-3xl border border-white/80 bg-white/70 p-3">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <p className="text-sm font-black text-gray-950">Nguồn gợi ý</p>
                            <p className="text-xs font-semibold leading-5 text-gray-500">
                                Chọn AI để tư vấn linh động theo hồ sơ cá nhân; chọn rule để xem gợi ý cố định, ổn định từ hệ thống.
                            </p>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2 lg:w-[420px]">
                            {[
                                ['ai', 'AI chuyên gia', Bot, 'Sáng tạo, cá nhân hóa hơn'],
                                ['rule', 'Rule hệ thống', SlidersHorizontal, 'Nhanh, rõ logic fallback']
                            ].map(([value, label, Icon, hint]) => {
                                const active = suggestionMode === value;
                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => {
                                            setSuggestionMode(value);
                                            setMessage('');
                                            setError('');
                                            setFallbackNotice('');
                                            syncQuerySelection(selectedGoal, selectedDetail, value);
                                        }}
                                        className={`rounded-2xl border px-4 py-3 text-left transition-all hover:-translate-y-0.5 ${
                                            active
                                                ? 'border-gray-950 bg-gray-950 text-white shadow-lg'
                                                : 'border-white bg-white text-gray-900 shadow-sm'
                                        }`}
                                    >
                                        <span className="flex items-center gap-2 text-sm font-black">
                                            <Icon className={`h-4 w-4 ${active ? 'text-pink-300' : 'text-pink-500'}`} />
                                            {label}
                                        </span>
                                        <span className={`mt-1 block text-xs font-semibold ${active ? 'text-white/70' : 'text-gray-500'}`}>
                                            {hint}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            <section className="mb-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <div className="flex flex-wrap gap-2">
                                <span className="inline-flex rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                                    {selectedGoalLabel}
                                </span>
                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-black ${
                                    suggestionSource === 'ai'
                                        ? 'bg-indigo-50 text-indigo-700'
                                        : suggestionSource === 'rule_fallback'
                                            ? 'bg-amber-50 text-amber-800'
                                            : 'bg-gray-100 text-gray-700'
                                }`}>
                                    {sourceLabel}
                                </span>
                                {selectedDetail && (
                                    <span className="inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-black text-cyan-800">
                                        {detailLabels[selectedDetail]}
                                    </span>
                                )}
                            </div>
                            <h2 className="mt-3 text-2xl font-black text-gray-950">Món nên mua tiếp theo</h2>
                            <p className="mt-1 text-sm font-semibold leading-6 text-gray-600">
                                {analysis?.summary || 'Hệ thống đang phân tích tủ đồ để tìm khoảng trống phù hợp nhất.'}
                            </p>
                            {analysis?.aiNote && (
                                <p className="mt-2 rounded-2xl bg-indigo-50 px-3 py-2 text-sm font-bold leading-6 text-indigo-800">
                                    {analysis.aiNote}
                                </p>
                            )}
                        </div>
                        <button
                            onClick={importSuggestions}
                            disabled={saving || suggestions.length === 0}
                            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-gray-950 px-5 text-sm font-black text-white transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? <Loader className="h-4 w-4 animate-spin" /> : <AlertCircle className="h-4 w-4" />}
                            Thêm tất cả gợi ý
                        </button>
                    </div>

                    {fallbackNotice && (
                        <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800">
                            {fallbackNotice}
                        </div>
                    )}

                    {loading ? (
                        <div className="flex justify-center py-14">
                            <Loader className="h-10 w-10 animate-spin text-pink-500" />
                        </div>
                    ) : suggestions.length === 0 ? (
                        <div className="mt-4 rounded-3xl border border-dashed border-gray-200 bg-white/70 py-12 text-center">
                            <ShoppingBag className="mx-auto h-14 w-14 text-pink-200" />
                            <p className="mt-3 text-lg font-black text-gray-900">Chưa phát hiện món cần mua mới</p>
                            <p className="mt-1 text-sm font-semibold text-gray-500">Tủ đồ đang khá ổn với mục tiêu này hoặc các gợi ý đã nằm trong danh sách cần mua.</p>
                        </div>
                    ) : (
                        <div className="mt-4 grid gap-4 lg:grid-cols-2">
                            {suggestions.map(item => (
                                <SuggestionCard key={`${item.title}-${item.category}`} item={item} onAdd={addSuggestion} />
                            ))}
                        </div>
                    )}
                </div>

                <aside className="rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                    <h2 className="text-xl font-black text-gray-950">Chẩn đoán tủ đồ</h2>
                    <p className="mt-2 text-sm font-semibold leading-6 text-gray-600">
                        {analysis?.description || 'Chọn mục tiêu để xem hệ thống ưu tiên món nào.'}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                        <div className="rounded-2xl bg-white p-3 shadow-sm">
                            <p className="text-xs font-black uppercase text-gray-500">Tổng món</p>
                            <p className="mt-1 text-2xl font-black text-gray-950">{analysis?.totalItems ?? 0}</p>
                        </div>
                        <div className="rounded-2xl bg-white p-3 shadow-sm">
                            <p className="text-xs font-black uppercase text-gray-500">Màu chính</p>
                            <p className="mt-1 text-lg font-black text-gray-950">{labelOf(colors, analysis?.dominantColor)}</p>
                        </div>
                    </div>

                    {analysis?.focus?.length > 0 && (
                        <div className="mt-4">
                            <p className="text-xs font-black uppercase text-gray-500">Ưu tiên khi mua</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {analysis.focus.map(item => (
                                    <span key={item} className="rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {analysis?.gaps?.length > 0 && (
                        <div className="mt-4">
                            <p className="text-xs font-black uppercase text-gray-500">Khoảng trống phát hiện</p>
                            <div className="mt-2 space-y-2">
                                {analysis.gaps.map(item => (
                                    <div key={item} className="rounded-2xl border border-amber-100 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>
            </section>

            <section className="rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-2xl font-black text-gray-950">Danh sách đã lưu</h2>
                        <p className="text-sm font-semibold text-gray-500">Dùng phần này như checklist mua sắm. Khi mua xong, đánh dấu “Đã mua”, rồi upload món đó vào tủ đồ.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {[
                            ['open', 'Đang cần mua'],
                            ['bought', 'Đã mua'],
                            ['dismissed', 'Đã bỏ qua'],
                            ['all', 'Tất cả']
                        ].map(([value, label]) => (
                            <button
                                key={value}
                                onClick={() => setStatus(value)}
                                className={`rounded-full px-4 py-2 text-sm font-black ${status === value ? 'bg-gray-950 text-white' : 'bg-white text-gray-600 shadow-sm'}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-14">
                        <Loader className="h-10 w-10 animate-spin text-pink-500" />
                    </div>
                ) : items.length === 0 ? (
                    <div className="mt-4 rounded-3xl border border-dashed border-gray-200 bg-white/70 py-12 text-center">
                        <ShoppingBag className="mx-auto h-14 w-14 text-pink-200" />
                        <p className="mt-3 text-lg font-black text-gray-900">Danh sách đang trống</p>
                        <p className="mt-1 text-sm font-semibold text-gray-500">Hãy thêm một gợi ý ở phía trên để bắt đầu kế hoạch mua sắm.</p>
                    </div>
                ) : (
                    <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {items.map(item => (
                            <WishlistCard key={item._id} item={item} onStatus={updateStatus} onDelete={deleteItem} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
