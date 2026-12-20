import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Camera, Heart, Images, Loader, Plus, RefreshCw, Trash2, X } from 'lucide-react';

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
    Casual: 'Thường ngày',
    Minimalist: 'Tối giản',
    Formal: 'Trang trọng',
    Streetwear: 'Đường phố',
    Sporty: 'Thể thao',
    Classic: 'Cổ điển',
    'Hang ngay': 'Hằng ngày',
    'Cong so': 'Công sở',
    'Di choi': 'Đi chơi',
    'Hen ho': 'Hẹn hò',
    'Tiec tung': 'Tiệc tùng',
    'The thao': 'Thể thao',
    'Trung tinh': 'Trung tính',
    'Sang mau': 'Sáng màu',
    'Toi mau': 'Tối màu',
    Pastel: 'Pastel',
    'Noi bat': 'Nổi bật',
    'Tuoi sang': 'Tươi sáng'
};

function pretty(value, fallback = '') {
    if (!value) return fallback;
    return labelMap[value] || value;
}

function outfitItems(outfit) {
    if (Array.isArray(outfit.items)) return outfit.items;
    return [outfit.top, outfit.bottom, outfit.shoes].filter(Boolean);
}

function outfitImages(outfit, limit = 3) {
    return outfitItems(outfit).filter(item => item?.image_url).slice(0, limit);
}

function collectionKey(collection) {
    return collection?.slug || String(collection?.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-');
}

const collectionOccasionRules = {
    'di-hoc': ['Hang ngay'],
    'di-lam': ['Cong so'],
    'di-choi': ['Di choi'],
    'hen-ho': ['Hen ho'],
    'du-lich': ['Di choi', 'Hang ngay', 'The thao']
};

function allowedOccasions(collection) {
    return collectionOccasionRules[collectionKey(collection)] || null;
}

function fitsCollection(outfit, collection) {
    const allowed = allowedOccasions(collection);
    if (!allowed) return true;
    return allowed.includes(outfit?.occasion);
}

function collectionRuleText(collection) {
    const allowed = allowedOccasions(collection);
    if (!allowed) return 'Album tự tạo có thể thêm mọi outfit đã lưu.';
    return `Album này chỉ nhận outfit: ${allowed.map(item => pretty(item)).join(', ')}.`;
}

function AlbumRow({ collection, active, onClick }) {
    const visibleOutfits = (collection.outfitIds || []).filter(outfit => fitsCollection(outfit, collection));
    const outfits = visibleOutfits.slice(0, 2);
    const total = visibleOutfits.length;

    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full rounded-3xl border p-3 text-left transition-all ${active ? 'border-pink-300 bg-white shadow-xl shadow-pink-100' : 'border-white/80 bg-white/74 shadow-sm hover:bg-white'}`}
        >
            <div className="flex items-center gap-3">
                <div className="relative flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gray-950 p-2">
                    <div className="absolute inset-0 opacity-80" style={{ background: `linear-gradient(135deg, ${collection.coverColor || '#ec4899'}, #020617)` }} />
                    {outfits.length > 0 ? (
                        <div className="relative flex -space-x-4">
                            {outfits.map((outfit, index) => {
                                const image = outfitImages(outfit, 1)[0];
                                return (
                                    <div key={outfit._id || index} className="h-14 w-14 overflow-hidden rounded-xl border-2 border-white bg-white shadow-sm">
                                        {image ? <img src={image.image_url} alt="" className="h-full w-full object-contain p-1" /> : <Images className="m-4 h-6 w-6 text-gray-300" />}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <Images className="relative h-9 w-9 text-white/70" />
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-lg font-black text-gray-950">{collection.name}</h3>
                        <span className="rounded-full bg-pink-50 px-2.5 py-1 text-xs font-black text-pink-600">{total}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm font-semibold leading-5 text-gray-500">{collection.description || 'Album outfit cá nhân.'}</p>
                </div>
            </div>
        </button>
    );
}

function OutfitCard({ outfit, actionLabel, onAction, onRemove, compact = false }) {
    const images = outfitImages(outfit, compact ? 2 : 4);
    const score = outfit.scores?.totalScore || outfit.scores?.colorScore || '--';

    return (
        <article className="rounded-3xl border border-white/80 bg-white/86 p-3 shadow-sm">
            <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'}`}>
                {images.map(item => (
                    <div key={item._id} className="aspect-square overflow-hidden rounded-2xl bg-gray-50">
                        <img src={item.image_url} alt={pretty(item.category, 'Món đồ')} className="h-full w-full object-contain p-2" />
                    </div>
                ))}
                {images.length === 0 && (
                    <div className="col-span-2 flex aspect-[2/1] items-center justify-center rounded-2xl bg-pink-50 text-pink-400">
                        <Camera className="h-8 w-8" />
                    </div>
                )}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
                <div>
                    <p className="text-sm font-black text-gray-950">{pretty(outfit.occasion, 'Outfit đã lưu')}</p>
                    <p className="text-xs font-bold text-gray-500">Điểm {score}</p>
                </div>
                <div className="flex gap-2">
                    {onRemove && (
                        <button onClick={onRemove} className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-red-500">
                            <Trash2 className="h-4 w-4" />
                        </button>
                    )}
                    {onAction && (
                        <button onClick={onAction} className="rounded-full bg-gray-950 px-4 py-2 text-xs font-black text-white">
                            {actionLabel}
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}

export default function Lookbook() {
    const { user, token, loading: authLoading } = useAuth();
    const [collections, setCollections] = useState([]);
    const [history, setHistory] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [form, setForm] = useState({ name: '', description: '' });
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [showPicker, setShowPicker] = useState(false);

    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
    const selected = collections.find(item => item._id === selectedId) || collections[0];
    const selectedOutfits = (selected?.outfitIds || []).filter(outfit => fitsCollection(outfit, selected));
    const hiddenMismatchCount = (selected?.outfitIds || []).length - selectedOutfits.length;
    const selectedOutfitIds = new Set((selected?.outfitIds || []).map(outfit => String(outfit._id)));
    const availableHistory = history.filter(outfit => !selectedOutfitIds.has(String(outfit._id)) && fitsCollection(outfit, selected));

    const fetchData = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const [lookbookRes, historyRes] = await Promise.all([
                axios.get(`${API}/lookbook`, { headers }),
                axios.get(`${API}/recommendation/history`, { headers })
            ]);
            const nextCollections = lookbookRes.data.collections || [];
            setCollections(nextCollections);
            setHistory(historyRes.data.outfits || []);
            setSelectedId(prev => prev || nextCollections[0]?._id || null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && token) fetchData();
    }, [user, token]);

    const createCollection = async () => {
        if (!form.name.trim()) {
            setMessage('Hãy nhập tên bộ sưu tập.');
            return;
        }
        await axios.post(`${API}/lookbook`, form, { headers });
        setForm({ name: '', description: '' });
        setMessage('Đã tạo bộ sưu tập mới.');
        fetchData();
    };

    const addOutfit = async (outfitId) => {
        if (!selected?._id) return;
        try {
            const res = await axios.post(`${API}/lookbook/${selected._id}/outfits`, { outfitId }, { headers });
            setMessage(res.data.message || 'Đã thêm outfit.');
            await fetchData();
        } catch (error) {
            setMessage(error.response?.data?.error || 'Không thể thêm outfit vào album này.');
        }
    };

    const removeOutfit = async (outfitId) => {
        if (!selected?._id) return;
        await axios.delete(`${API}/lookbook/${selected._id}/outfits/${outfitId}`, { headers });
        setMessage('Đã bỏ outfit khỏi album.');
        fetchData();
    };

    if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;

    return (
        <div className="mx-auto max-w-[1320px] px-4 py-5">
            <header className="mb-4 rounded-3xl border border-white/80 bg-white/78 p-5 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <BookOpen className="h-4 w-4" />
                            Lookbook
                        </div>
                        <h1 className="mt-2 text-3xl font-black text-gray-950">Bộ sưu tập outfit</h1>
                        <p className="mt-1 max-w-3xl text-sm font-semibold text-gray-600">
                            Gom outfit đẹp thành album theo bối cảnh. Album chỉ hiện ảnh đại diện, bấm vào mới xem chi tiết để giao diện gọn hơn.
                        </p>
                    </div>
                    <button onClick={fetchData} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-black text-pink-600 shadow-sm">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Làm mới
                    </button>
                </div>
            </header>

            {message && <div className="mb-4 rounded-2xl border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm font-bold text-cyan-800">{message}</div>}

            <section className="mb-4 rounded-3xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                <div className="grid gap-3 lg:grid-cols-[0.8fr_1.2fr_auto]">
                    <input value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Tên album mới, ví dụ: Đi cafe cuối tuần" className="fashion-input h-12 rounded-2xl px-4 font-bold" />
                    <input value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} placeholder="Mô tả ngắn cho album..." className="fashion-input h-12 rounded-2xl px-4 font-bold" />
                    <button onClick={createCollection} className="fashion-button inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 font-black">
                        <Plus className="h-5 w-5" />
                        Tạo album
                    </button>
                </div>
            </section>

            {loading ? (
                <div className="flex justify-center py-16"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>
            ) : (
                <div className="grid gap-4 xl:grid-cols-[390px_1fr]">
                    <aside className="rounded-3xl border border-white/80 bg-white/76 p-4 shadow-sm backdrop-blur">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-xl font-black text-gray-950">Album</h2>
                            <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">{collections.length}</span>
                        </div>
                        <div className="max-h-[calc(100vh-310px)] space-y-3 overflow-y-auto pr-1">
                            {collections.map(collection => (
                                <AlbumRow
                                    key={collection._id}
                                    collection={collection}
                                    active={selected?._id === collection._id}
                                    onClick={() => setSelectedId(collection._id)}
                                />
                            ))}
                        </div>
                    </aside>

                    <section className="rounded-3xl border border-white/80 bg-white/82 p-5 shadow-sm backdrop-blur">
                        <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <p className="text-xs font-black uppercase tracking-wide text-pink-500">Chi tiết album</p>
                                <h2 className="text-3xl font-black text-gray-950">{selected?.name || 'Lookbook'}</h2>
                                <p className="mt-1 text-sm font-semibold text-gray-500">{selected?.description}</p>
                                <p className="mt-2 text-xs font-black text-pink-500">{collectionRuleText(selected)}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <span className="inline-flex items-center gap-2 rounded-full bg-gray-950 px-4 py-2 text-sm font-black text-white">
                                    <Heart className="h-4 w-4 text-pink-300" />
                                    {selectedOutfits.length} outfit
                                </span>
                                <button onClick={() => setShowPicker(true)} className="fashion-button inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-black">
                                    <Plus className="h-4 w-4" />
                                    Thêm outfit
                                </button>
                            </div>
                        </div>

                        {hiddenMismatchCount > 0 && (
                            <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800">
                                Đã ẩn {hiddenMismatchCount} outfit không đúng ngữ cảnh album này. Hãy thêm outfit phù hợp hơn bằng nút “Thêm outfit”.
                            </div>
                        )}

                        {selectedOutfits.length === 0 ? (
                            <div className="mt-5 rounded-3xl border border-dashed border-gray-200 py-20 text-center">
                                <Images className="mx-auto h-14 w-14 text-pink-200" />
                                <p className="mt-3 text-xl font-black text-gray-900">Album còn trống</p>
                                <p className="text-sm font-semibold text-gray-500">Bấm “Thêm outfit” để chọn outfit đúng ngữ cảnh album.</p>
                            </div>
                        ) : (
                            <div className="mt-5 grid gap-3 md:grid-cols-2">
                                {selectedOutfits.map(outfit => (
                                    <OutfitCard key={outfit._id} outfit={outfit} onRemove={() => removeOutfit(outfit._id)} />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            )}

            {showPicker && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/45 p-4 backdrop-blur-sm">
                    <section className="max-h-[86vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-white/70 bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-gray-100 p-5">
                            <div>
                                <p className="text-xs font-black uppercase tracking-wide text-pink-500">Thêm vào album</p>
                                <h3 className="text-2xl font-black text-gray-950">{selected?.name || 'Lookbook'}</h3>
                            </div>
                            <button onClick={() => setShowPicker(false)} className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-700">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="max-h-[68vh] overflow-y-auto p-5">
                            {availableHistory.length === 0 ? (
                                <div className="rounded-3xl border border-dashed border-gray-200 py-14 text-center text-sm font-bold text-gray-500">
                                    Không còn outfit mới để thêm vào album này.
                                </div>
                            ) : (
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {availableHistory.map(outfit => (
                                        <OutfitCard key={outfit._id} outfit={outfit} actionLabel="Thêm" onAction={() => addOutfit(outfit._id)} compact />
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
