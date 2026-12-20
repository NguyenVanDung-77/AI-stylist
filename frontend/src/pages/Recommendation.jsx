import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import {
    ArrowRight,
    Brain,
    CalendarCheck,
    CalendarDays,
    CloudSun,
    History,
    Info,
    Loader,
    RefreshCcw,
    Save,
    Shirt,
    ShoppingBag,
    Sparkles,
    Star,
    ThumbsDown,
    ThumbsUp,
    X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { useWeather } from '../context/WeatherContext';
import { occasions } from '../i18n/options';

function todayInputValue() {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 10);
}

function scoreLabel(value) {
    const score = Number(value);
    return Number.isFinite(score) ? Math.round(score) : '--';
}

function cleanExplanation(explanation, scores) {
    const text = String(explanation || '').trim();
    const total = scoreLabel(scores?.totalScore);
    if (!text) return 'Outfit này được chọn dựa trên dịp mặc, thời tiết, độ hài hòa màu và dữ liệu tủ đồ hiện tại.';
    return text
        .replace(/tổng điểm\s+(NaN|undefined|null)\/100/gi, `tổng điểm ${total}/100`)
        .replace(/đạt\s+(NaN|undefined|null)\/100/gi, 'được hệ thống chấm theo tiêu chí này')
        .replace(/\bNaN\/100\b/gi, `${total}/100`);
}

function normalizeText(value = '') {
    return String(value)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function hasFootballIntent(...values) {
    const text = normalizeText(values.filter(Boolean).join(' '));
    return ['da bong', 'bong da', 'futsal', 'football', 'soccer'].some(keyword => text.includes(keyword));
}

function itemText(item) {
    if (!item) return '';
    return normalizeText([
        item.originalName,
        item.category,
        item.style,
        item.occasion,
        item.color_family,
        item.material,
        item.length,
        ...(Array.isArray(item.detected_tags) ? item.detected_tags : [])
    ].filter(Boolean).join(' '));
}

function isFootballTop(item) {
    const text = itemText(item);
    return ['da bong', 'bong da', 'football', 'soccer', 'futsal', 'jersey', 'ao da banh', 'ao bong da', 'training', 'polyester', 'dri-fit', 'dry fit', 'mesh']
        .some(keyword => text.includes(keyword));
}

function isFootballBottom(item) {
    const text = itemText(item);
    return ['da bong', 'bong da', 'football', 'soccer', 'futsal', 'sport', 'the thao', 'training', 'athletic', 'polyester']
        .some(keyword => text.includes(keyword)) && ['ngan', 'short'].some(keyword => text.includes(keyword));
}

function isFootballShoe(item) {
    const text = itemText(item);
    return Boolean(item) && ['giay', 'shoe'].some(keyword => text.includes(keyword)) && ['da bong', 'bong da', 'football', 'soccer', 'futsal', 'san co', 'san nhan tao', 'giay dinh', 'cleat', 'stud', 'tf', 'ic']
        .some(keyword => text.includes(keyword));
}

function footballWishlistAdviceFor(outfit, occasion, customOccasion) {
    if (!outfit || outfit.wishlistAdvice) return outfit?.wishlistAdvice || null;
    if (!hasFootballIntent(occasion, customOccasion, outfit.occasion, outfit.customOccasion, outfit.context)) return null;

    const missingItems = [];
    if (!isFootballTop(outfit.top)) missingItems.push('áo đá bóng hoặc áo thể thao thoát mồ hôi');
    if (!isFootballBottom(outfit.bottom)) missingItems.push('quần short đá bóng hoặc quần thể thao co giãn');
    if (!isFootballShoe(outfit.shoes)) missingItems.push('giày đá bóng/futsal đúng mặt sân');
    if (!missingItems.length) return null;

    return {
        goal: 'sport',
        detail: 'football',
        mode: 'ai',
        title: 'Phương án tạm, nên nâng cấp đồ đá bóng',
        message: `Outfit này ưu tiên đồ ngắn, thoáng và dễ vận động vì tủ đồ hiện tại chưa có đủ đồ chuyên cho đá bóng. Để đá bóng tốt và an toàn hơn, bạn nên chuẩn bị thêm ${missingItems.join(', ')}. Có thể mở trang Cần mua để xem gợi ý cụ thể hơn.`,
        missingItems
    };
}

const occasionDetails = {
    'The thao': ['Đá bóng', 'Chạy bộ', 'Gym', 'Chạy marathon', 'Cầu lông', 'Thể thao nhẹ'],
    'Tiec tung': ['Tiệc công ty', 'Đi nhậu với bạn bè', 'Tiệc cưới', 'Sinh nhật', 'Gala cuối năm'],
    'Di choi': ['Đi biển', 'Đi cà phê', 'Dạo phố', 'Du lịch ngắn ngày'],
    'Cong so': ['Họp khách hàng', 'Thuyết trình', 'Phỏng vấn', 'Gặp đối tác'],
    'Hen ho': ['Cà phê nhẹ', 'Ăn tối', 'Xem phim', 'Dạo phố'],
    'Hang ngay': ['Đi học', 'Đi chợ', 'Ở nhà', 'Gặp bạn nhanh']
};

const fengShuiGoals = [
    ['can_bang', 'Cân bằng, dễ mặc'],
    ['may_man', 'May mắn, tươi sáng'],
    ['tu_tin', 'Tự tin, nổi bật'],
    ['tai_loc', 'Tài lộc, trang nhã'],
    ['tinh_cam', 'Tình cảm, mềm mại']
];

const replacementLabels = {
    top: 'Đổi áo',
    bottom: 'Đổi quần',
    shoes: 'Đổi giày',
    similar: 'Đổi món chưa hợp'
};

const feedbackReasons = [
    ['too_hot', 'Quá nóng/không thoải mái'],
    ['wrong_occasion', 'Chưa đúng dịp'],
    ['not_my_style', 'Không đúng phong cách'],
    ['color_not_preferred', 'Màu không hợp gu']
];

function personalizationSummary(profile, option) {
    if (!profile?.evidenceCount) {
        return 'Phản hồi về outfit sẽ được dùng để cân bằng các gợi ý sau; rule thời tiết và dịp vẫn luôn được ưu tiên.';
    }

    const labels = {
        style: 'style',
        color_family: 'colorFamily',
        fit: 'fit',
        category: 'category',
        occasion: 'occasion',
        season: 'season'
    };
    const display = (field, values = []) => values
        .map(value => labels[field] ? option(labels[field], value) : value)
        .filter(Boolean)
        .join(', ');
    const preferredStyles = display('style', profile.topPreferences?.style);
    const preferredColors = display('color_family', profile.topPreferences?.color_family);
    const avoidedStyles = display('style', profile.topAvoidances?.style);
    const parts = [];

    if (preferredStyles) parts.push(`ưu tiên phong cách ${preferredStyles}`);
    if (preferredColors) parts.push(`thiên về màu ${preferredColors}`);
    if (avoidedStyles) parts.push(`hạn chế phong cách ${avoidedStyles}`);

    return parts.length
        ? `Đang học từ ${profile.evidenceCount} phản hồi: ${parts.join('; ')}.`
        : `Đang có ${profile.evidenceCount} phản hồi nhưng chưa thấy xu hướng đủ rõ.`;
}

function wishlistAdviceUrl(advice) {
    if (!advice) return '/wishlist';
    const params = new URLSearchParams({
        goal: advice.goal || 'sport',
        mode: advice.mode || 'ai'
    });
    if (advice.detail) params.set('detail', advice.detail);
    return `/wishlist?${params.toString()}`;
}

const DRAFT_VERSION = 1;

function recommendationDraftKey(userId) {
    return `ai-stylist:recommendation-draft:${userId || 'guest'}`;
}

function readRecommendationDraft(userId) {
    if (typeof window === 'undefined') return null;
    try {
        const raw = window.sessionStorage.getItem(recommendationDraftKey(userId));
        if (!raw) return null;
        const draft = JSON.parse(raw);
        return draft?.version === DRAFT_VERSION ? draft : null;
    } catch {
        return null;
    }
}

function writeRecommendationDraft(userId, draft) {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.setItem(recommendationDraftKey(userId), JSON.stringify({
            ...draft,
            version: DRAFT_VERSION,
            savedAt: Date.now()
        }));
    } catch {
        // sessionStorage may be unavailable in strict browser privacy modes.
    }
}

function clearRecommendationDraft(userId) {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.removeItem(recommendationDraftKey(userId));
    } catch {
        // Ignore storage cleanup failures; UI state still works in memory.
    }
}

export default function Recommendation() {
    const { user, token, loading: authLoading } = useAuth();
    const { option } = useI18n();
    const { location, weather: currentWeather } = useWeather();
    const [outfit, setOutfit] = useState(null);
    const [source, setSource] = useState('');
    const [weather, setWeather] = useState(null);
    const [fengShui, setFengShui] = useState(null);
    const [personalization, setPersonalization] = useState(null);
    const [useFengShui, setUseFengShui] = useState(false);
    const [fengShuiDate, setFengShuiDate] = useState(todayInputValue);
    const [fengShuiGoal, setFengShuiGoal] = useState('can_bang');
    const [occasion, setOccasion] = useState('');
    const [customOccasion, setCustomOccasion] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [wearing, setWearing] = useState(false);
    const [replacingTarget, setReplacingTarget] = useState('');
    const [feedbackLoading, setFeedbackLoading] = useState(false);
    const [showFeedbackReasons, setShowFeedbackReasons] = useState(false);
    const [feedbackMessage, setFeedbackMessage] = useState('');
    const [selectedRating, setSelectedRating] = useState(0);
    const [error, setError] = useState('');
    const [errorAction, setErrorAction] = useState(null);
    const [message, setMessage] = useState('');
    const [draftUserId, setDraftUserId] = useState('');

    const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
    const selectedDetails = occasionDetails[occasion] || [];
    const selectedOccasionLabel = occasion ? option('occasion', occasion) : '';
    const finalOccasionText = customOccasion.trim() || selectedOccasionLabel;
    const wishlistAdvice = footballWishlistAdviceFor(outfit, occasion, customOccasion);

    useEffect(() => {
        const userId = user?._id || user?.id || '';
        if (!userId || draftUserId === userId) return;

        const draft = readRecommendationDraft(userId);
        if (draft) {
            setOutfit(draft.outfit || null);
            setSource(draft.source || '');
            setWeather(draft.weather || null);
            setFengShui(draft.fengShui || null);
            setPersonalization(draft.personalization || null);
            setUseFengShui(Boolean(draft.useFengShui));
            setFengShuiDate(draft.fengShuiDate || todayInputValue());
            setFengShuiGoal(draft.fengShuiGoal || 'can_bang');
            setOccasion(draft.occasion || '');
            setCustomOccasion(draft.customOccasion || '');
            setError(draft.error || '');
            setErrorAction(draft.errorAction || null);
            setMessage(draft.message || '');
        }
        setDraftUserId(userId);
    }, [user?._id, user?.id, draftUserId]);

    useEffect(() => {
        const userId = user?._id || user?.id || '';
        if (!userId || draftUserId !== userId) return;

        const hasDraft = Boolean(
            outfit ||
            source ||
            weather ||
            fengShui ||
            personalization ||
            useFengShui ||
            occasion ||
            customOccasion ||
            error ||
            errorAction ||
            message
        );

        if (!hasDraft) {
            clearRecommendationDraft(userId);
            return;
        }

        writeRecommendationDraft(userId, {
            outfit,
            source,
            weather,
            fengShui,
            personalization,
            useFengShui,
            fengShuiDate,
            fengShuiGoal,
            occasion,
            customOccasion,
            error,
            errorAction,
            message
        });
    }, [
        user?._id,
        user?.id,
        draftUserId,
        outfit,
        source,
        weather,
        fengShui,
        personalization,
        useFengShui,
        fengShuiDate,
        fengShuiGoal,
        occasion,
        customOccasion,
        error,
        errorAction,
        message
    ]);

    if (authLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader className="h-10 w-10 animate-spin text-pink-500" />
            </div>
        );
    }
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    const pickQuickOccasion = (value) => {
        setOccasion(prev => {
            const next = prev === value ? '' : value;
            if (next !== prev) setCustomOccasion('');
            return next;
        });
    };

    const clearOccasion = () => {
        setOccasion('');
        setCustomOccasion('');
        setErrorAction(null);
    };

    const generateOutfit = async () => {
        const detail = customOccasion.trim();
        const finalOccasion = detail || occasion;
        if (!finalOccasion) {
            setError('Hãy chọn một dịp nhanh hoặc nhập ngữ cảnh cụ thể như đi đá bóng, chạy marathon, tiệc công ty.');
            setErrorAction(null);
            return;
        }

        setLoading(true);
        setError('');
        setErrorAction(null);
        setMessage('');
        setOutfit(null);
        setFengShui(null);
        setPersonalization(null);
        setFeedbackMessage('');
        setShowFeedbackReasons(false);
        setSelectedRating(0);
        try {
            const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/generate', {
                occasion: finalOccasion,
                customOccasion: detail,
                weatherCity: location.city,
                weatherLat: location.lat,
                weatherLon: location.lon,
                useFengShui,
                fengShuiDate,
                fengShuiGoal
            }, { headers: authHeaders });
            setOutfit(res.data.outfit);
            setSource(res.data.source);
            setWeather(res.data.weather || currentWeather || null);
            setFengShui(res.data.fengShui || null);
            setPersonalization(res.data.personalization || null);
        } catch (err) {
            const data = err.response?.data || {};
            setError(data.error || 'Không thể tạo gợi ý outfit.');
            setErrorAction(data.wishlistGoal ? { goal: data.wishlistGoal, mode: data.wishlistMode || 'ai', detail: data.wishlistDetail || '' } : null);
        } finally {
            setLoading(false);
        }
    };

    const saveOutfit = async () => {
        if (!outfit) return;
        setSaving(true);
        setError('');
        setErrorAction(null);
        setMessage('');
        try {
            const itemIds = [outfit.top, outfit.bottom, outfit.shoes].filter(Boolean).map(item => item._id);
            const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/save', {
                itemIds,
                occasion: finalOccasionText || occasion || 'Hằng ngày',
                source,
                explanation: outfit.explanation,
                scores: outfit.scores,
                isFavorite: true
            }, { headers: authHeaders });
            setMessage(res.data.message || 'Đã lưu outfit.');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể lưu outfit.');
        } finally {
            setSaving(false);
        }
    };

    const submitFeedback = async ({ feedbackType, reason = '', rating } = {}) => {
        if (!outfit || feedbackLoading) return;
        const itemIds = [outfit.top, outfit.bottom, outfit.shoes].filter(Boolean).map(item => item._id);
        if (itemIds.length < 2) return;

        setFeedbackLoading(true);
        setFeedbackMessage('');
        try {
            const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/feedback', {
                itemIds,
                occasion: finalOccasionText || occasion || outfit.occasion || 'Hang ngay',
                feedbackType,
                reason,
                rating
            }, { headers: authHeaders });
            if (feedbackType === 'rating') setSelectedRating(Number(rating));
            setPersonalization(res.data.personalization || null);
            setShowFeedbackReasons(false);
            setFeedbackMessage(res.data.message || 'Đã ghi nhận phản hồi.');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể ghi nhận phản hồi lúc này.');
        } finally {
            setFeedbackLoading(false);
        }
    };

    const markWornToday = async () => {
        if (!outfit) return;
        const itemIds = [outfit.top, outfit.bottom, outfit.shoes].filter(Boolean).map(item => item._id);
        if (itemIds.length === 0) return;

        setWearing(true);
        setError('');
        setErrorAction(null);
        setMessage('');
        try {
            await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/wear-logs', {
                itemIds,
                wornDate: new Date().toISOString(),
                occasion: finalOccasionText || occasion || 'Hằng ngày',
                rating: selectedRating || undefined,
                notes: `Ghi nhanh từ gợi ý outfit: ${outfit.explanation || ''}`.slice(0, 1000)
            }, { headers: authHeaders });
            setMessage(selectedRating ? 'Đã ghi outfit và điểm đánh giá vào Lịch mặc hôm nay.' : 'Đã ghi outfit này vào Lịch mặc hôm nay. Có thể đánh giá để hệ thống hiểu gu hơn.');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể ghi Lịch mặc hôm nay.');
        } finally {
            setWearing(false);
        }
    };

    const replaceOutfitItem = async (target) => {
        if (!outfit || replacingTarget) return;

        const currentItemIds = {
            top: outfit.top?._id,
            bottom: outfit.bottom?._id,
            shoes: outfit.shoes?._id
        };

        if (!currentItemIds.top || !currentItemIds.bottom) {
            setError('Outfit hiện tại chưa đủ áo và quần để đổi món.');
            setErrorAction(null);
            return;
        }

        setReplacingTarget(target);
        setError('');
        setErrorAction(null);
        setMessage('');

        try {
            const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/replace', {
                currentItemIds,
                target,
                occasion: occasion || customOccasion.trim() || outfit.occasion || 'Hang ngay',
                customOccasion: customOccasion.trim(),
                weatherCity: location.city,
                weatherLat: location.lat,
                weatherLon: location.lon,
                useFengShui,
                fengShuiDate,
                fengShuiGoal
            }, { headers: authHeaders });

            setOutfit(res.data.outfit);
            setSource(res.data.source || 'scoring');
            setWeather(res.data.weather || currentWeather || null);
            setFengShui(res.data.fengShui || null);
            setPersonalization(res.data.personalization || null);
            setFeedbackMessage('Đã ghi nhận thao tác đổi món để cân bằng gợi ý tiếp theo.');
            setShowFeedbackReasons(false);
            setSelectedRating(0);
            setMessage(res.data.message || 'Đã đổi món trong outfit.');
        } catch (err) {
            const data = err.response?.data || {};
            setError(data.error || 'Không thể đổi món phù hợp lúc này.');
            setErrorAction(data.wishlistGoal ? { goal: data.wishlistGoal, mode: data.wishlistMode || 'ai', detail: data.wishlistDetail || '' } : null);
        } finally {
            setReplacingTarget('');
        }
    };

    const renderItemCard = (item, role, target) => {
        if (!item) return null;
        const isReplacing = replacingTarget === target;
        return (
            <div className="fashion-card flex min-w-0 flex-col rounded-2xl p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wide text-gray-500">{role}</span>
                    <span className="rounded-full bg-pink-50 px-2 py-1 text-[11px] font-black text-pink-600">
                        {option('colorFamily', item.color_family)}
                    </span>
                </div>
                <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-xl bg-white shadow-inner md:h-48">
                    <img src={item.image_url} alt={item.name || item.category} className="h-full w-full object-contain p-2" />
                </div>
                <div className="mt-2 min-w-0 text-center">
                    <h4 className="truncate text-sm font-black text-gray-950">{option('category', item.category)}</h4>
                    <p className="truncate text-xs font-semibold text-gray-500">{option('style', item.style)}</p>
                </div>
                {target && (
                    <button
                        type="button"
                        onClick={() => replaceOutfitItem(target)}
                        disabled={Boolean(replacingTarget) || loading}
                        className="mt-3 inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-pink-100 bg-white px-3 text-xs font-black text-gray-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-pink-200 hover:text-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
                        title={replacementLabels[target]}
                    >
                        {isReplacing ? <Loader className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4 text-pink-500" />}
                        {isReplacing ? 'Đang đổi...' : replacementLabels[target]}
                    </button>
                )}
            </div>
        );
    };

    const renderScorePill = (label, value, accent = false) => (
        <span className={`inline-flex items-center justify-between gap-2 rounded-full px-3 py-1.5 text-xs font-black ${
            accent ? 'bg-gray-950 text-white' : 'border border-gray-100 bg-white text-gray-700'
        }`}>
            {label}
            <strong>{scoreLabel(value)}</strong>
        </span>
    );

    return (
        <div className="mx-auto max-w-[1180px] px-3 py-4 font-sans">
            <header className="mb-3 flex flex-col gap-3 rounded-2xl border border-white/80 bg-white/78 p-3 shadow-sm backdrop-blur md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-gray-950 md:text-3xl">
                        <Sparkles className="h-7 w-7 text-pink-500" />
                        Stylist AI
                    </h1>
                    <p className="mt-1 max-w-3xl text-sm font-semibold text-gray-600">
                        Gợi ý outfit theo dịp mặc, thời tiết, phong cách cá nhân và ngữ cảnh cụ thể bạn nhập.
                    </p>
                </div>
                <Link to="/outfit-history" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-2.5 text-sm font-black text-gray-900 shadow-sm transition-all hover:-translate-y-0.5 hover:border-pink-200 hover:text-pink-600">
                    <History className="h-4 w-4 text-pink-500" />
                    Lịch sử outfit
                </Link>
            </header>

            <section className="fashion-panel rounded-2xl p-4">
                <div className="border-b border-gray-100 pb-3">
                    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_180px] xl:items-end">
                        <div className="min-w-0">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                <label className="text-sm font-black text-gray-800">Bạn mặc dịp gì?</label>
                                {(occasion || customOccasion) && (
                                    <button type="button" onClick={clearOccasion} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-black text-gray-600 hover:bg-gray-200">
                                        <X className="h-3.5 w-3.5" />
                                        Xóa chọn
                                    </button>
                                )}
                            </div>
                            <input
                                value={customOccasion}
                                onChange={(event) => {
                                    setCustomOccasion(event.target.value);
                                    if (!event.target.value.trim()) return;
                                }}
                                placeholder={occasion
                                    ? `Bổ sung chi tiết cho ${selectedOccasionLabel.toLowerCase()}, ví dụ: đá bóng, chạy bộ, tiệc công ty...`
                                    : 'Nhập trực tiếp, ví dụ: đi đá bóng, chạy marathon, tiệc công ty, đi biển...'}
                                className="h-11 w-full rounded-2xl border border-gray-200 bg-white px-4 font-semibold text-gray-900 shadow-sm transition-colors focus:border-pink-400 focus:ring-pink-400"
                            />
                            <div className="mt-2 flex flex-wrap gap-2">
                                {occasions.map(item => {
                                    const active = occasion === item;
                                    return (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => pickQuickOccasion(item)}
                                            className={`rounded-full border px-3 py-1.5 text-xs font-black shadow-sm transition-all ${
                                                active
                                                    ? 'border-gray-950 bg-gray-950 text-white shadow-lg'
                                                    : 'border-pink-100 bg-white/85 text-gray-700 hover:-translate-y-0.5 hover:border-pink-200 hover:bg-pink-50 hover:text-pink-600'
                                            }`}
                                        >
                                            {option('occasion', item)}
                                        </button>
                                    );
                                })}
                            </div>

                            {selectedDetails.length > 0 && (
                                <div className="mt-3 rounded-2xl border border-pink-100 bg-pink-50/55 p-3">
                                    <div className="mb-2 text-xs font-black uppercase tracking-wide text-pink-500">
                                        Chi tiết cho {selectedOccasionLabel}
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedDetails.map(detail => {
                                            const active = customOccasion.trim().toLowerCase() === detail.toLowerCase();
                                            return (
                                                <button
                                                    key={detail}
                                                    type="button"
                                                    onClick={() => setCustomOccasion(active ? '' : detail)}
                                                    className={`rounded-full border px-3 py-1.5 text-xs font-black transition-all ${
                                                        active
                                                            ? 'border-pink-500 bg-pink-500 text-white shadow-md'
                                                            : 'border-white bg-white text-gray-700 hover:-translate-y-0.5 hover:text-pink-600'
                                                    }`}
                                                >
                                                    {detail}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                        <button
                            onClick={generateOutfit}
                            disabled={loading}
                            className="fashion-button flex h-11 w-full items-center justify-center gap-2 rounded-2xl px-5 font-bold shadow-lg transition-transform hover:-translate-y-0.5 disabled:opacity-70"
                        >
                            {loading ? <Loader className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                            {loading ? 'Đang tạo...' : 'Tạo gợi ý'}
                        </button>
                    </div>

                    <div className="mt-3 grid gap-2 lg:grid-cols-[auto_180px_1fr] lg:items-center">
                        <button
                            type="button"
                            onClick={() => setUseFengShui(prev => !prev)}
                            className={`inline-flex h-10 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-black transition ${
                                useFengShui ? 'bg-gray-950 text-white shadow-lg' : 'bg-pink-50 text-gray-700 shadow-sm hover:text-pink-600'
                            }`}
                        >
                            <Sparkles className="h-4 w-4" />
                            {useFengShui ? 'Phong thủy đang bật' : 'Gợi ý phong thủy'}
                        </button>
                        <label className={`relative block ${useFengShui ? '' : 'pointer-events-none opacity-45'}`}>
                            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pink-500" />
                            <input
                                type="date"
                                value={fengShuiDate}
                                onChange={(event) => setFengShuiDate(event.target.value)}
                                className="fashion-input h-10 w-full rounded-2xl pl-10 pr-3 text-sm font-bold"
                            />
                        </label>
                        <select
                            value={fengShuiGoal}
                            disabled={!useFengShui}
                            onChange={(event) => setFengShuiGoal(event.target.value)}
                            className="fashion-input h-10 w-full rounded-2xl px-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
                        >
                            {fengShuiGoals.map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {error && (
                    <div className="mt-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-center text-sm font-bold text-red-700">
                        <p>{error}</p>
                        {errorAction && (
                            <Link
                                to={`/wishlist?goal=${encodeURIComponent(errorAction.goal)}&mode=${encodeURIComponent(errorAction.mode)}${errorAction.detail ? `&detail=${encodeURIComponent(errorAction.detail)}` : ''}`}
                                className="mt-3 inline-flex h-10 items-center justify-center rounded-2xl bg-gray-950 px-4 text-sm font-black text-white transition-all hover:-translate-y-0.5"
                            >
                                Xem gợi ý cần mua
                            </Link>
                        )}
                    </div>
                )}
                {message && <div className="mt-3 rounded-xl border border-green-100 bg-green-50 p-3 text-center text-sm font-bold text-green-700">{message}</div>}

                {(weather || fengShui?.enabled) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                        {weather && (
                            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-2 text-sm font-black text-cyan-900">
                                <CloudSun className="h-4 w-4 text-cyan-600" />
                                <span>{weather.city}{weather.country ? `, ${weather.country}` : ''}</span>
                                <span>{Math.round(weather.feelsLike ?? weather.temp)}°C</span>
                                <span className="font-bold text-cyan-700">{weather.displayDescription || weather.description || weather.main}</span>
                            </div>
                        )}
                        {fengShui?.enabled && (
                            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-amber-100 bg-amber-50 px-3 py-2 text-sm font-black text-amber-950">
                                <CalendarDays className="h-4 w-4 text-amber-500" />
                                <span className="truncate">
                                    Mệnh {fengShui.birthYearCanChi?.element} · ngày {fengShui.dayCanChi?.label} · ưu tiên {fengShui.recommendedColors?.slice(0, 3).join(', ')}
                                </span>
                            </div>
                        )}
                    </div>
                )}

                {outfit ? (
                    <div className="mt-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                            <h3 className="flex items-center gap-2 text-lg font-black text-gray-900">
                                <Shirt className="h-5 w-5 text-pink-500" />
                                Trang phục đề xuất
                            </h3>
                            <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                                Tổng điểm {scoreLabel(outfit.scores?.totalScore)}
                            </span>
                        </div>

                        {wishlistAdvice && (
                            <div className="mb-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
                                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="min-w-0">
                                        <div className="mb-2 flex items-center gap-2">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                                                <ShoppingBag className="h-5 w-5" />
                                            </span>
                                            <p className="text-sm font-black text-amber-950">{wishlistAdvice.title}</p>
                                        </div>
                                        <p className="text-sm font-semibold leading-6 text-amber-900">
                                            {wishlistAdvice.message}
                                        </p>
                                        {wishlistAdvice.missingItems?.length > 0 && (
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                {wishlistAdvice.missingItems.map(item => (
                                                    <span key={item} className="rounded-full bg-white px-3 py-1 text-xs font-black text-amber-700 shadow-sm">
                                                        {item}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <Link
                                        to={wishlistAdviceUrl(wishlistAdvice)}
                                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-gray-950 px-4 text-sm font-black text-white transition-all hover:-translate-y-0.5"
                                    >
                                        Xem gợi ý cần mua
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>
                        )}

                        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_380px]">
                            <div className={`grid gap-3 ${outfit.shoes ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                                {renderItemCard(outfit.top, 'Phần trên', 'top')}
                                {renderItemCard(outfit.bottom, 'Phần dưới', 'bottom')}
                                {renderItemCard(outfit.shoes, 'Giày', 'shoes')}
                            </div>

                            <aside className="rounded-2xl border border-pink-100 bg-pink-50/55 p-4 shadow-sm">
                                <div className="mb-2 flex items-center gap-2 text-gray-950">
                                    <Info className="h-4 w-4 text-pink-500" />
                                    <h4 className="text-sm font-black">Vì sao gợi ý?</h4>
                                </div>
                                <p className="text-sm font-semibold leading-6 text-gray-700">
                                    {cleanExplanation(outfit.explanation, outfit.scores)}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {renderScorePill('Màu', outfit.scores?.colorScore)}
                                    {renderScorePill('Dịp', outfit.scores?.occasionScore)}
                                    {renderScorePill('Thời tiết', outfit.scores?.weatherScore)}
                                    {renderScorePill('Độ mới', outfit.scores?.recencyScore)}
                                    {Number(outfit.scores?.personalizationAdjustment) !== 0 && (
                                        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-black ${Number(outfit.scores?.personalizationAdjustment) > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                            Gu cá nhân
                                            <strong>{Number(outfit.scores?.personalizationAdjustment) > 0 ? '+' : ''}{outfit.scores?.personalizationAdjustment}</strong>
                                        </span>
                                    )}
                                    {fengShui?.enabled && renderScorePill('Phong thủy', outfit.scores?.fengShuiScore, true)}
                                </div>
                                <div className="mt-3 rounded-2xl border border-violet-100 bg-violet-50/70 p-3">
                                    <div className="flex items-start gap-2">
                                        <Brain className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                                        <div>
                                            <p className="text-sm font-black text-violet-950">{personalization?.active ? 'Cá nhân hóa đang hoạt động' : 'Dạy AI gu của bạn'}</p>
                                            <p className="mt-0.5 text-xs font-semibold leading-5 text-violet-800">{personalizationSummary(personalization, option)}</p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => submitFeedback({ feedbackType: 'like' })}
                                            disabled={feedbackLoading}
                                            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-black text-emerald-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-50 disabled:opacity-60"
                                        >
                                            <ThumbsUp className="h-3.5 w-3.5" /> Hợp gu
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowFeedbackReasons(value => !value)}
                                            disabled={feedbackLoading}
                                            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-black text-rose-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-50 disabled:opacity-60"
                                        >
                                            <ThumbsDown className="h-3.5 w-3.5" /> Chưa hợp
                                        </button>
                                    </div>
                                    {showFeedbackReasons && (
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {feedbackReasons.map(([value, label]) => (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    onClick={() => submitFeedback({ feedbackType: 'dislike', reason: value })}
                                                    disabled={feedbackLoading}
                                                    className="rounded-full border border-rose-100 bg-white px-2.5 py-1 text-[11px] font-black text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 disabled:opacity-60"
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-violet-100 pt-2.5">
                                        <span className="text-xs font-bold text-violet-800">Đánh giá độ phù hợp</span>
                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4, 5].map(value => (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    aria-label={`Đánh giá ${value} sao`}
                                                    onClick={() => submitFeedback({ feedbackType: 'rating', rating: value })}
                                                    disabled={feedbackLoading}
                                                    className="rounded p-0.5 transition hover:scale-110 disabled:opacity-60"
                                                >
                                                    <Star className={`h-4 w-4 ${value <= selectedRating ? 'fill-amber-400 text-amber-400' : 'text-violet-300'}`} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    {feedbackMessage && <p className="mt-2 text-xs font-bold text-emerald-700">{feedbackMessage}</p>}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => replaceOutfitItem('similar')}
                                    disabled={Boolean(replacingTarget) || loading}
                                    className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 text-sm font-black text-gray-900 transition-all hover:-translate-y-0.5 hover:border-pink-200 hover:text-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {replacingTarget === 'similar' ? <Loader className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4 text-pink-500" />}
                                    {replacingTarget === 'similar' ? 'Đang đổi...' : replacementLabels.similar}
                                </button>
                                <button
                                    onClick={saveOutfit}
                                    disabled={saving}
                                    className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-2xl bg-pink-600 px-4 text-sm font-black text-white transition-colors hover:bg-pink-700 disabled:opacity-60"
                                >
                                    <Save className="h-4 w-4" />
                                    {saving ? 'Đang lưu...' : 'Lưu outfit'}
                                </button>
                                <button
                                    onClick={markWornToday}
                                    disabled={wearing}
                                    className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-2xl bg-gray-950 px-4 text-sm font-black text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
                                >
                                    <CalendarCheck className="h-4 w-4" />
                                    {wearing ? 'Đang ghi...' : 'Mặc hôm nay'}
                                </button>
                            </aside>
                        </div>
                    </div>
                ) : !loading && !error && (
                    <div className="mt-3 rounded-2xl border border-dashed border-gray-300 bg-gray-50 py-8 text-center">
                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-gray-100 bg-white shadow-sm">
                            <Shirt className="h-7 w-7 text-gray-400" />
                        </div>
                        <h3 className="mb-1 text-lg font-black text-gray-900">Chưa có gợi ý nào</h3>
                        <p className="text-sm font-semibold text-gray-500">Chọn dịp nhanh hoặc nhập ngữ cảnh cụ thể để xem outfit phù hợp.</p>
                    </div>
                )}
            </section>
        </div>
    );
}
