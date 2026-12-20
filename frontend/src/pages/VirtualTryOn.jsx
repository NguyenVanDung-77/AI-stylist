import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { Camera, Check, ImagePlus, Loader, Sparkles, Wand2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

const API_URL = 'https://site--ai-stylist-backend--2dnl9v6txccw.code.run';
function normalizeCategory(category = '') {
    return String(category)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
}

function isUpperCategory(category) {
    return ['tops', 'ao', 'outerwear', 'khoac', 'ao khoac', 'dresses', 'vay'].includes(normalizeCategory(category));
}

function isBottomCategory(category) {
    return ['bottoms', 'quan'].includes(normalizeCategory(category));
}

function isSupportedCategory(category) {
    return isUpperCategory(category) || isBottomCategory(category);
}

function orderTryOnItems(sourceItems) {
    const upper = sourceItems.find(item => isUpperCategory(item.category));
    const bottom = sourceItems.find(item => isBottomCategory(item.category));
    return [upper, bottom].filter(Boolean);
}

function imageSrc(url) {
    if (!url) return '';
    if (/^https?:\/\//.test(url) || url.startsWith('blob:') || url.startsWith('data:')) return url;
    return `${API_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

function providerLabel(session) {
    if (!session) return '';
    if (session.provider === 'mirrago') return 'Mirrago';
    if (session.provider?.startsWith('chain:mirrago')) return 'Mirrago chain';
    if (session.provider === 'lightx') return 'LightX';
    if (session.provider?.startsWith('chain:lightx')) return 'LightX chain';
    if (session.provider?.startsWith('chain:')) return 'AI chain';
    if (session.provider === 'mock-fallback' || session.provider === 'mock') return 'Demo';
    if (session.provider?.startsWith('huggingface') || session.provider?.startsWith('hf-catvton')) return 'AI thật';
    if (session.provider === 'replicate' || session.provider === 'fal') return 'AI thật';
    return session.provider || 'Đã lưu';
}

export default function VirtualTryOn() {
    const { user, token, loading: authLoading } = useAuth();
    const { option } = useI18n();
    const [items, setItems] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [personFile, setPersonFile] = useState(null);
    const [personPreview, setPersonPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    useEffect(() => {
        if (!token) return;
        fetchData();
    }, [token]);

    useEffect(() => {
        if (!personFile) {
            setPersonPreview('');
            return undefined;
        }
        const url = URL.createObjectURL(personFile);
        setPersonPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [personFile]);

    if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    async function fetchData() {
        try {
            const [wardrobeRes, tryOnRes] = await Promise.all([
                axios.get(`${API_URL}/api/wardrobe?page=1&limit=96`, { headers }),
                axios.get(`${API_URL}/api/try-on`, { headers })
            ]);
            setItems(wardrobeRes.data.items || []);
            setSessions(tryOnRes.data.sessions || []);
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tải dữ liệu thử đồ.');
        }
    }

    function isSupported(item) {
        return isSupportedCategory(item.category);
    }

    function toggleItem(id) {
        const item = items.find(entry => entry._id === id);
        if (!item || !isSupported(item)) {
            setError('Thử đồ AI hiện chỉ hỗ trợ áo, áo khoác, váy hoặc quần.');
            return;
        }

        setError('');
        setSelectedIds(prev => {
            if (prev.includes(id)) return prev.filter(entry => entry !== id);
            const current = items.filter(entry => prev.includes(entry._id));
            const isUpper = isUpperCategory(item.category);
            const sameGroupIds = current
                .filter(entry => isUpper ? isUpperCategory(entry.category) : isBottomCategory(entry.category))
                .map(entry => entry._id);
            return [...prev.filter(entryId => !sameGroupIds.includes(entryId)), id].slice(0, 2);
        });
    }

    async function createTryOn() {
        if (!personFile) {
            setError('Hãy chọn ảnh người rõ mặt và thân trên/toàn thân.');
            return;
        }
        if (!selectedIds.length) {
            setError('Hãy chọn một áo/áo khoác/váy hoặc một quần để thử.');
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');
        try {
            const form = new FormData();
            const orderedSelectedItems = orderTryOnItems(items.filter(item => selectedIds.includes(item._id)));
            form.append('personImage', personFile);
            form.append('itemIds', orderedSelectedItems.map(item => item._id).join(','));
            const res = await axios.post(`${API_URL}/api/try-on`, form, {
                headers: { ...headers, 'Content-Type': 'multipart/form-data' }
            });
            setSessions(prev => [res.data.session, ...prev.filter(item => item._id !== res.data.session._id)]);
            setMessage(res.data.warning || res.data.session.note || 'Đã tạo phiên thử đồ.');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tạo ảnh thử đồ.');
        } finally {
            setLoading(false);
        }
    }

    const selectedItems = orderTryOnItems(items.filter(item => selectedIds.includes(item._id)));
    const latest = sessions[0];

    return (
        <div className="mx-auto max-w-[1480px] px-4 py-5 font-sans">
            <header className="mb-4 rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-3 text-2xl font-black tracking-tight text-gray-950 md:text-3xl">
                            <Wand2 className="h-7 w-7 text-pink-500" />
                            Thử đồ AI
                        </h1>
                        <p className="mt-1 max-w-3xl text-sm font-semibold text-gray-600">
                            Chọn ảnh người, thêm một món trên và một quần. Kết quả luôn nằm bên phải để xem ngay khi AI tạo xong.
                        </p>
                    </div>
                    <span className="rounded-full bg-pink-50 px-4 py-2 text-xs font-black text-pink-600">
                        Tối đa 2 lượt AI/outfit
                    </span>
                </div>
            </header>

            {error && <div className="mb-4 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-bold text-red-600">{error}</div>}
            {message && <div className="mb-4 rounded-2xl border border-cyan-100 bg-cyan-50 p-4 text-sm font-bold text-cyan-700">{message}</div>}

            <section className="grid grid-cols-1 gap-4 xl:grid-cols-[0.82fr_1.08fr_0.92fr]">
                <div className="fashion-panel rounded-3xl p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                            <p className="text-xs font-black uppercase tracking-wide text-pink-500">Ảnh người</p>
                            <h2 className="text-xl font-black text-gray-950">Ảnh rõ mặt và thân người</h2>
                        </div>
                        <label className="fashion-button inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-black">
                            <ImagePlus className="h-4 w-4" />
                            Chọn ảnh
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/avif"
                                className="hidden"
                                onChange={(e) => setPersonFile(e.target.files?.[0] || null)}
                            />
                        </label>
                    </div>

                    <div className="flex h-[560px] max-h-[calc(100vh-180px)] min-h-[420px] items-center justify-center rounded-3xl border border-dashed border-pink-200 bg-white/72 p-4">
                        {personPreview ? (
                            <img src={personPreview} alt="Ảnh người thử đồ" className="max-h-full w-full rounded-2xl object-contain" />
                        ) : (
                            <div className="max-w-sm text-center">
                                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-pink-50 text-pink-500">
                                    <Camera className="h-8 w-8" />
                                </div>
                                <p className="text-lg font-black text-gray-950">Chọn ảnh để thử đồ</p>
                                <p className="mt-2 text-sm font-semibold text-gray-500">
                                    Ảnh thấy rõ thân trên hoặc toàn thân sẽ cho kết quả phủ đồ tốt hơn.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="fashion-panel rounded-3xl p-5">
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <p className="text-xs font-black uppercase tracking-wide text-pink-500">Chọn đồ thử</p>
                            <h2 className="text-xl font-black text-gray-950">{selectedIds.length}/2 món đã chọn</h2>
                        </div>
                        <button
                            onClick={createTryOn}
                            disabled={loading}
                            className="fashion-button inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-black disabled:opacity-60"
                        >
                            {loading ? <Loader className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                            {loading ? 'Đang tạo...' : 'Tạo ảnh thử đồ'}
                        </button>
                    </div>

                    <div className="mb-4 rounded-2xl border border-pink-100 bg-pink-50/60 p-3">
                        <p className="text-xs font-black uppercase tracking-wide text-pink-500">Set đang thử</p>
                        <div className="mt-2 flex min-h-16 items-center gap-2">
                            {selectedItems.length ? selectedItems.map(item => (
                                <button
                                    key={item._id}
                                    type="button"
                                    onClick={() => toggleItem(item._id)}
                                    className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white bg-white p-2 shadow-sm transition-transform hover:-translate-y-0.5"
                                    title="Bấm để bỏ chọn"
                                >
                                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-gray-950 px-2 py-0.5 text-[9px] font-black text-white">
                                        {isBottomCategory(item.category) ? 'Dưới' : 'Trên'}
                                    </span>
                                    <img src={imageSrc(item.image_url)} alt={item.originalName} className="h-full w-full object-contain" />
                                </button>
                            )) : (
                                <p className="text-sm font-semibold text-gray-500">Chọn áo/áo khoác/váy và quần nếu muốn thử đủ bộ.</p>
                            )}
                        </div>
                    </div>

                    <div className="grid h-[462px] max-h-[calc(100vh-338px)] min-h-[320px] grid-cols-2 gap-3 overflow-auto pr-1 md:grid-cols-3">
                        {items.map(item => {
                            const active = selectedIds.includes(item._id);
                            const supported = isSupported(item);
                            return (
                                <button
                                    key={item._id}
                                    type="button"
                                    onClick={() => toggleItem(item._id)}
                                    className={`group relative rounded-2xl border bg-white p-2 text-left shadow-sm transition-all ${supported ? 'hover:-translate-y-0.5 hover:shadow-md' : 'opacity-35'} ${active ? 'border-pink-400 ring-4 ring-pink-100' : 'border-gray-100'}`}
                                >
                                    {!supported && <span className="absolute left-3 top-3 z-10 rounded-full bg-gray-950 px-2 py-1 text-[10px] font-black text-white">Sau</span>}
                                    <span className={`absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white shadow ${active ? 'bg-pink-500 text-white' : 'bg-white text-gray-300'}`}>
                                        {active && <Check className="h-4 w-4" />}
                                    </span>
                                    <div className="flex h-32 items-center justify-center rounded-xl bg-gray-50">
                                        <img src={imageSrc(item.image_url)} alt={item.originalName} className="h-full w-full object-contain p-2" />
                                    </div>
                                    <p className="mt-2 truncate text-sm font-black text-gray-950">{option('category', item.category)}</p>
                                    <p className="truncate text-xs font-semibold text-gray-500">{option('style', item.style)} · {option('colorFamily', item.color_family)}</p>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <aside className="fashion-panel rounded-3xl p-5 xl:sticky xl:top-5 xl:self-start">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                            <p className="text-xs font-black uppercase tracking-wide text-pink-500">Kết quả</p>
                            <h2 className="text-xl font-black text-gray-950">{latest ? 'Ảnh thử đồ' : 'Sẵn sàng tạo ảnh'}</h2>
                        </div>
                        {latest && (
                            <span className={`rounded-full px-3 py-1 text-xs font-black ${latest.status === 'completed' ? 'bg-gray-950 text-white' : 'bg-amber-100 text-amber-700'}`}>
                                {latest.status === 'completed' ? providerLabel(latest) : 'Chưa tạo được ảnh'}
                            </span>
                        )}
                    </div>

                    {latest ? (
                        <>
                            <div className="flex h-[520px] max-h-[calc(100vh-235px)] min-h-[360px] items-center justify-center rounded-3xl bg-gradient-to-br from-white via-pink-50/40 to-cyan-50/60 p-3">
                                <img src={imageSrc(latest.resultImageUrl || latest.personImageUrl)} alt="Kết quả thử đồ" className="max-h-full w-full rounded-2xl object-contain shadow-sm" />
                            </div>
                            <div className="mt-4 rounded-2xl border border-gray-100 bg-white/82 p-4">
                                <p className="line-clamp-3 text-sm font-bold text-gray-600">{latest.note || 'Phiên thử đồ đã được lưu.'}</p>
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-xs font-semibold text-gray-400">{new Date(latest.createdAt).toLocaleString('vi-VN')}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {(latest.itemIds || []).map(item => (
                                            <span key={item._id} className="rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                                                {option('category', item.category)}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex h-[520px] max-h-[calc(100vh-235px)] min-h-[360px] items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-white/70 p-10 text-center">
                            <div>
                                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gray-950 text-pink-200 shadow-lg">
                                    <Sparkles className="h-8 w-8" />
                                </div>
                                <p className="text-lg font-black text-gray-950">Kết quả sẽ hiện ở đây</p>
                                <p className="mt-2 text-sm font-semibold text-gray-500">Sau khi chọn ảnh và đồ, bấm tạo để xem ảnh thử ngay trên màn hình này.</p>
                            </div>
                        </div>
                    )}
                </aside>
            </section>
        </div>
    );
}
