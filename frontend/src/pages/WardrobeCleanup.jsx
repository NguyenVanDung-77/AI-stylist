import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
    AlertTriangle,
    BarChart3,
    Check,
    CheckCircle2,
    Eye,
    Heart,
    Info,
    Layers3,
    Loader,
    Palette,
    RefreshCw,
    Shirt,
    Sparkles,
    Trash2,
    Wand2,
    X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api';

const priorityStyles = {
    high: 'border-rose-100 bg-rose-50 text-rose-700',
    medium: 'border-amber-100 bg-amber-50 text-amber-700',
    low: 'border-cyan-100 bg-cyan-50 text-cyan-700'
};

const typeIcons = {
    duplicate: Layers3,
    similar: Layers3,
    visual_duplicate: Layers3,
    color_overlap: Palette,
    gender_mismatch: AlertTriangle,
    rarely_used: AlertTriangle,
    stale: AlertTriangle,
    metadata: Wand2,
    style_conflict: Sparkles,
    gap: Wand2
};

const typeLabels = {
    all: 'Tất cả',
    duplicate: 'Đồ trùng',
    similar: 'Tương tự',
    visual_duplicate: 'Ảnh gần trùng',
    color_overlap: 'Trùng màu',
    gender_mismatch: 'Lệch hồ sơ',
    rarely_used: 'Ít dùng',
    stale: 'Lâu chưa mặc',
    metadata: 'Metadata',
    style_conflict: 'Lệch style',
    gap: 'Thiếu món'
};

const categories = {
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
    Accessories: 'Phụ kiện'
};

const colors = {
    'Trung tinh': 'Trung tính',
    'Sang mau': 'Sáng màu',
    'Toi mau': 'Tối màu',
    'Noi bat': 'Nổi bật',
    Pastel: 'Pastel'
};

const seasons = {
    'Bon mua': 'Bốn mùa',
    Ha: 'Hè',
    Thu: 'Mưa/thu',
    Dong: 'Lạnh'
};

function priorityLabel(priority) {
    if (priority === 'high') return 'Quan trọng';
    if (priority === 'medium') return 'Vừa';
    return 'Nhẹ';
}

function itemName(item) {
    return item?.displayName || categories[item?.category] || 'Món đồ';
}

function itemMeta(item) {
    return [
        categories[item?.category] || item?.category,
        colors[item?.color_family] || item?.color_family,
        item?.style,
        seasons[item?.season] || item?.season,
        item?.length
    ].filter(Boolean).join(' · ');
}

function sourceLabel(source) {
    if (source === 'groq') return 'Groq AI + rule bảo vệ';
    if (source === 'groq+rules') return 'Groq AI + rule bổ sung';
    if (source === 'rule-fallback') return 'Rule fallback';
    if (source === 'rules') return 'Quét nhanh bằng rule';
    return source || 'Rule';
}

function CleanupItem({ item, selected, onToggle, tone = 'review' }) {
    const comparison = tone === 'comparison';
    const selectedClass = comparison ? 'border-cyan-400 ring-cyan-100' : 'border-pink-400 ring-pink-100';

    return (
        <button
            type="button"
            onClick={() => onToggle(item._id)}
            className={`group grid grid-cols-[82px_minmax(0,1fr)] gap-3 rounded-2xl border bg-white p-2.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${
                selected ? `${selectedClass} ring-4` : 'border-gray-100'
            }`}
        >
            <div className="relative flex aspect-square items-center justify-center rounded-xl bg-gradient-to-br from-pink-50 via-white to-cyan-50 p-1.5">
                <img src={item.image_url} alt={itemName(item)} className="max-h-full max-w-full object-contain" />
                <span className={`absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white shadow ${
                    selected ? 'bg-pink-500 text-white' : 'bg-white/92 text-transparent'
                }`}>
                    <Check className="h-4 w-4" />
                </span>
            </div>
            <div className="min-w-0 py-1">
                <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-black text-gray-950">{itemName(item)}</p>
                    {item.isFavorite && <Heart className="h-4 w-4 shrink-0 fill-pink-500 text-pink-500" />}
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] font-bold leading-4 text-gray-500">{itemMeta(item)}</p>
                {item.cleanupNote && (
                    <p className="mt-2 line-clamp-3 text-xs font-semibold leading-5 text-gray-700">{item.cleanupNote}</p>
                )}
            </div>
        </button>
    );
}

function StatCard({ icon: Icon, label, value, hint }) {
    return (
        <div className="cleanup-surface rounded-2xl border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-black uppercase text-gray-500">{label}</p>
                    <p className="mt-1 text-2xl font-black text-gray-950">{value}</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-950 text-white">
                    <Icon className="h-5 w-5" />
                </span>
            </div>
            {hint && <p className="mt-2 text-xs font-semibold leading-5 text-gray-500">{hint}</p>}
        </div>
    );
}

function CleanupCard({ card, selectedIds, onToggle, onOpen }) {
    const Icon = typeIcons[card.type] || AlertTriangle;
    const items = card.items || [];
    const comparisonItems = card.comparisonItems || [];

    return (
        <article className="cleanup-surface rounded-2xl border border-white/80 bg-white/86 p-4 shadow-sm backdrop-blur">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-950 text-white shadow-lg">
                            <Icon className="h-5 w-5" />
                        </span>
                        <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            {typeLabels[card.type] || 'Gợi ý'}
                        </span>
                        <span className={`rounded-full border px-3 py-1 text-xs font-black ${priorityStyles[card.priority] || priorityStyles.low}`}>
                            {priorityLabel(card.priority)}
                        </span>
                        {card.visualEvidence?.similarity && (
                            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-black text-violet-700">
                                Ảnh giống {card.visualEvidence.similarity}%
                            </span>
                        )}
                    </div>
                    <h2 className="mt-3 text-xl font-black leading-tight text-gray-950">{card.title}</h2>
                    <p className="mt-2 max-w-4xl text-sm font-semibold leading-6 text-gray-700">{card.reason}</p>
                </div>
                <button
                    type="button"
                    onClick={() => onOpen(card)}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-100 bg-white px-3 text-sm font-black text-gray-700 shadow-sm hover:border-pink-200 hover:text-pink-600"
                >
                    <Eye className="h-4 w-4" />
                    Chi tiết
                </button>
            </div>

            {card.insights?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {card.insights.map((insight, index) => (
                        <span key={`${insight}-${index}`} className="rounded-full bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-700">
                            {insight}
                        </span>
                    ))}
                </div>
            )}

            {card.action && (
                <p className="mt-3 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-black leading-6 text-amber-900">
                    {card.action}
                </p>
            )}

            {items.length > 0 && (
                <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-xs font-black uppercase text-gray-500">Món nên xem lại</p>
                        <p className="text-xs font-bold text-gray-400">Bấm vào item để tick chọn</p>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {items.map(item => (
                            <CleanupItem
                                key={item._id}
                                item={item}
                                selected={selectedIds.includes(item._id)}
                                onToggle={onToggle}
                            />
                        ))}
                    </div>
                </div>
            )}

            {comparisonItems.length > 0 && (
                <div className="mt-4 rounded-2xl border border-cyan-100 bg-cyan-50/70 p-3">
                    <p className="mb-2 text-xs font-black uppercase text-cyan-800">So sánh với nền tủ</p>
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {comparisonItems.map(item => (
                            <CleanupItem
                                key={`compare-${item._id}`}
                                item={item}
                                selected={selectedIds.includes(item._id)}
                                onToggle={onToggle}
                                tone="comparison"
                            />
                        ))}
                    </div>
                </div>
            )}
        </article>
    );
}

export default function WardrobeCleanup() {
    const { user, token, loading: authLoading } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [aiLoading, setAiLoading] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [detailCard, setDetailCard] = useState(null);
    const [error, setError] = useState(null);
    const [activeType, setActiveType] = useState('all');

    const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    const fetchCleanup = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(`${API}/cleanup`, { headers: authHeaders });
            setData(res.data);
            setSelectedIds([]);
        } catch {
            setError('Không thể tải dữ liệu dọn tủ.');
        } finally {
            setLoading(false);
        }
    };

    const scanWithAi = async () => {
        setAiLoading(true);
        setError(null);
        try {
            const res = await axios.post(`${API}/cleanup/ai-scan`, {}, { headers: authHeaders });
            setData(res.data);
            setSelectedIds([]);
        } catch (err) {
            setError(err.response?.data?.error || 'AI chưa phân tích được tủ đồ.');
        } finally {
            setAiLoading(false);
        }
    };

    useEffect(() => {
        if (user && token) fetchCleanup();
    }, [user, token]);

    const cards = data?.cards || [];
    const typeFilters = useMemo(() => {
        const uniqueTypes = [...new Set(cards.map(card => card.type))];
        return ['all', ...uniqueTypes];
    }, [cards]);
    const visibleCards = activeType === 'all' ? cards : cards.filter(card => card.type === activeType);
    const actionableCards = cards.filter(card => card.items?.length || card.comparisonItems?.length);
    const summary = data?.summary || {};

    const toggleSelected = (id) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]);
    };

    const deleteSelected = async () => {
        if (!selectedIds.length) return;
        setDeleting(true);
        setError(null);
        try {
            await axios.delete(`${API}/cleanup/items/bulk`, {
                headers: authHeaders,
                data: { ids: selectedIds }
            });
            setConfirmOpen(false);
            await scanWithAi();
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể xoá các món đã chọn.');
        } finally {
            setDeleting(false);
        }
    };

    if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    return (
        <div className="cleanup-page mx-auto max-w-[1220px] px-4 py-5">
            <header className="cleanup-surface mb-4 rounded-2xl border border-white/80 bg-white/80 p-5 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-3 py-1 text-xs font-black text-cyan-700">
                            <Sparkles className="h-4 w-4" />
                            Dọn tủ thông minh
                        </div>
                        <h1 className="mt-2 text-3xl font-black tracking-tight text-gray-950">Tối ưu hoá tủ đồ</h1>
                        <p className="mt-1 max-w-3xl text-sm font-semibold leading-6 text-gray-600">
                            Hệ thống so toàn bộ tủ theo màu, style, độ dài, mùa, fit, lịch mặc, ảnh sản phẩm và hồ sơ cá nhân để tìm món trùng vai trò, món lệch style hoặc nhóm cần chỉnh metadata.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button onClick={scanWithAi} disabled={aiLoading} className="fashion-button inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-black disabled:opacity-60">
                            {aiLoading ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                            {aiLoading ? 'Đang phân tích...' : 'AI phân tích'}
                        </button>
                        <button onClick={fetchCleanup} className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-black text-gray-700 shadow-sm hover:bg-gray-50">
                            <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                            Quét nhanh
                        </button>
                        <Link to="/wardrobe" className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-black text-gray-700 shadow-sm hover:bg-gray-50">
                            <Shirt className="h-4 w-4" />
                            Sửa tủ đồ
                        </Link>
                    </div>
                </div>
            </header>

            {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 font-bold text-red-600">{error}</div>}

            {loading && !data ? (
                <div className="flex justify-center py-20"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>
            ) : (
                <>
                    <section className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                        <StatCard icon={BarChart3} label="Điểm gọn gàng" value={summary.cleanupScore ?? 100} hint={sourceLabel(data?.source)} />
                        <StatCard icon={Shirt} label="Tổng món" value={summary.total ?? 0} hint="Toàn bộ item trong tủ hiện tại" />
                        <StatCard icon={AlertTriangle} label="Vấn đề" value={summary.issueCount ?? 0} hint="Số nhóm cần xem lại" />
                        <StatCard icon={Palette} label="Màu chính" value={summary.dominantColor?.label || 'Chưa rõ'} hint={summary.dominantColor ? `${summary.dominantColor.count} món` : ''} />
                        <StatCard icon={Sparkles} label="Style chính" value={summary.dominantStyle?.label || 'Chưa rõ'} hint={summary.dominantStyle ? `${summary.dominantStyle.count} món` : ''} />
                    </section>

                    {cards.length > 0 && (
                        <section className="cleanup-surface mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/80 bg-white/75 p-3 shadow-sm backdrop-blur">
                            {typeFilters.map(type => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setActiveType(type)}
                                    className={`rounded-full px-3 py-2 text-xs font-black transition ${
                                        activeType === type
                                            ? 'bg-gray-950 text-white shadow'
                                            : 'bg-white text-gray-600 hover:text-pink-600'
                                    }`}
                                >
                                    {typeLabels[type] || type}
                                </button>
                            ))}
                        </section>
                    )}

                    {cards.length === 0 ? (
                        <section className="cleanup-surface rounded-2xl border border-white/80 bg-white/82 p-10 text-center shadow-sm backdrop-blur">
                            <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-emerald-500" />
                            <h2 className="text-3xl font-black text-gray-950">Tủ đồ đang ổn</h2>
                            <p className="mt-2 font-semibold text-gray-500">Chưa có nhóm món nào cần xử lý ngay.</p>
                        </section>
                    ) : visibleCards.length === 0 ? (
                        <section className="cleanup-surface rounded-2xl border border-white/80 bg-white/82 p-10 text-center shadow-sm backdrop-blur">
                            <Info className="mx-auto mb-4 h-14 w-14 text-pink-300" />
                            <h2 className="text-2xl font-black text-gray-950">Không có card trong bộ lọc này</h2>
                        </section>
                    ) : (
                        <div className="grid grid-cols-1 gap-4">
                            {visibleCards.map((card, index) => (
                                <CleanupCard
                                    key={`${card.type}-${card.title}-${index}`}
                                    card={card}
                                    selectedIds={selectedIds}
                                    onToggle={toggleSelected}
                                    onOpen={setDetailCard}
                                />
                            ))}
                        </div>
                    )}

                    {actionableCards.length > 0 && (
                        <p className="mt-4 rounded-2xl border border-white/80 bg-white/70 px-4 py-3 text-sm font-semibold leading-6 text-gray-600">
                            Gợi ý dọn tủ chỉ là phân tích hỗ trợ. Tín hiệu ảnh chỉ đánh dấu các ảnh rất giống nhau, không tự kết luận cần xoá. Hãy mở chi tiết, so sánh ảnh và metadata trước khi xóa, nhất là với món yêu thích hoặc món phục vụ mùa/dịp riêng.
                        </p>
                    )}
                </>
            )}

            {selectedIds.length > 0 && (
                <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 flex-wrap items-center justify-center gap-3 rounded-2xl border border-white/80 bg-gray-950 px-4 py-3 text-white shadow-[0_24px_80px_rgba(15,23,42,0.28)]">
                    <span className="text-sm font-black">{selectedIds.length} món đã chọn</span>
                    <button onClick={() => setSelectedIds([])} className="rounded-xl bg-white/10 px-3 py-2 text-xs font-black hover:bg-white/15">Bỏ chọn</button>
                    <button onClick={() => setConfirmOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-pink-500 px-4 py-2 text-xs font-black hover:bg-pink-400">
                        <Trash2 className="h-4 w-4" /> Xoá
                    </button>
                </div>
            )}

            {detailCard && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/35 px-4 backdrop-blur-sm">
                    <div className="max-h-[88vh] w-full max-w-3xl overflow-auto rounded-2xl border border-white/80 bg-white p-5 shadow-[0_30px_120px_rgba(15,23,42,0.28)]">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-black uppercase tracking-wide text-pink-500">{typeLabels[detailCard.type] || 'Gợi ý'}</p>
                                <h2 className="mt-1 text-2xl font-black text-gray-950">{detailCard.title}</h2>
                            </div>
                            <button onClick={() => setDetailCard(null)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-gray-500 hover:bg-gray-100">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <p className="mt-4 rounded-2xl bg-pink-50 p-4 text-sm font-semibold leading-6 text-gray-700">{detailCard.reason}</p>
                        {detailCard.insights?.length > 0 && (
                            <div className="mt-3 grid gap-2 md:grid-cols-2">
                                {detailCard.insights.map((insight, index) => (
                                    <div key={`${insight}-${index}`} className="rounded-2xl bg-gray-50 px-4 py-3 text-sm font-bold text-gray-700">
                                        {insight}
                                    </div>
                                ))}
                            </div>
                        )}
                        {detailCard.action && <p className="mt-3 rounded-2xl bg-amber-50 p-4 text-sm font-black leading-6 text-amber-900">{detailCard.action}</p>}
                    </div>
                </div>
            )}

            {confirmOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/35 px-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl border border-white/80 bg-white p-5 shadow-[0_30px_120px_rgba(15,23,42,0.28)]">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-black uppercase tracking-wide text-rose-500">Xác nhận xoá</p>
                                <h2 className="mt-1 text-2xl font-black text-gray-950">Xoá {selectedIds.length} món khỏi tủ?</h2>
                            </div>
                            <button onClick={() => setConfirmOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-gray-500 hover:bg-gray-100">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <p className="mt-3 text-sm font-semibold leading-6 text-gray-600">Chỉ xoá những món bạn chắc chắn không còn dùng. Hành động này cũng xoá file ảnh local nếu item đang dùng ảnh trong `/uploads`.</p>
                        <div className="mt-5 flex gap-3">
                            <button onClick={() => setConfirmOpen(false)} className="flex-1 rounded-2xl bg-gray-50 px-4 py-3 font-black text-gray-700 hover:bg-gray-100">
                                Huỷ
                            </button>
                            <button onClick={deleteSelected} disabled={deleting} className="flex-1 rounded-2xl bg-rose-500 px-4 py-3 font-black text-white hover:bg-rose-600 disabled:opacity-60">
                                {deleting ? 'Đang xoá...' : 'Xoá'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
