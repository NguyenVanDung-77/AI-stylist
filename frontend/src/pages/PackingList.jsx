import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import {
    Briefcase,
    CalendarDays,
    Check,
    ChevronRight,
    CloudRain,
    CloudSun,
    Loader,
    MapPin,
    PackageCheck,
    Shirt,
    Umbrella
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

const destinations = [
    { id: 'quy-nhon', label: 'Quy Nhơn', detail: 'Bình Định', city: 'Quy Nhon,VN', lat: 13.782, lon: 109.219 },
    { id: 'da-nang', label: 'Đà Nẵng', detail: 'Việt Nam', city: 'Da Nang,VN', lat: 16.0678, lon: 108.2208 },
    { id: 'nha-trang', label: 'Nha Trang', detail: 'Khánh Hòa', city: 'Nha Trang,VN', lat: 12.2388, lon: 109.1967 },
    { id: 'hcm', label: 'TP.HCM', detail: 'Việt Nam', city: 'Ho Chi Minh City,VN', lat: 10.7769, lon: 106.7009 },
    { id: 'ha-noi', label: 'Hà Nội', detail: 'Việt Nam', city: 'Hanoi,VN', lat: 21.0278, lon: 105.8342 },
    { id: 'da-lat', label: 'Đà Lạt', detail: 'Lâm Đồng', city: 'Da Lat,VN', lat: 11.9404, lon: 108.4583 }
];

const tripTypes = [
    { id: 'city', label: 'Du lịch phố' },
    { id: 'beach', label: 'Đi biển' },
    { id: 'business', label: 'Công tác' },
    { id: 'resort', label: 'Nghỉ dưỡng' },
    { id: 'cool', label: 'Nơi mát/lạnh' }
];

const categoryFallback = {
    Tops: 'Áo',
    Ao: 'Áo',
    Outerwear: 'Áo khoác',
    Khoac: 'Áo khoác',
    Bottoms: 'Quần',
    Quan: 'Quần',
    Dresses: 'Váy',
    Vay: 'Váy',
    Shoes: 'Giày',
    Giay: 'Giày'
};

const styleFallback = {
    Casual: 'Thường ngày',
    Minimalist: 'Tối giản',
    Formal: 'Trang trọng',
    Streetwear: 'Đường phố',
    Sporty: 'Thể thao',
    Vintage: 'Cổ điển'
};

const colorFallback = {
    'Trung tinh': 'Trung tính',
    'Sang mau': 'Sáng màu',
    'Toi mau': 'Tối màu',
    Pastel: 'Pastel',
    'Noi bat': 'Nổi bật'
};

function todayInputValue() {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 10);
}

function formatDate(value) {
    return new Date(value).toLocaleDateString('vi-VN', {
        weekday: 'short',
        day: '2-digit',
        month: '2-digit'
    });
}

function weatherLabel(weather) {
    if (!weather) return 'Chưa có dự báo';
    const temp = Math.round(weather.feelsLike ?? weather.temp);
    return `${temp}°C · ${weather.displayDescription || weather.description || weather.main || 'dự báo'}`;
}

function cleanLabel(option, group, value, fallbackMap = {}) {
    if (!value) return 'Chưa rõ';
    const translated = option(group, value);
    const looksGarbled = (text = '') => [...text].some((char) => {
        const code = char.codePointAt(0);
        return char === '?' || code === 0xfffd || code === 0x00c2 || code === 0x00c3 || code === 0x00c4 || code === 0x00c6 || (code >= 0x80 && code <= 0x9f);
    });
    if (translated && translated !== value && !looksGarbled(translated)) return translated;
    return fallbackMap[value] || value;
}

function itemKey(item) {
    return item?._id || item?.label || item?.originalName;
}

function ItemTile({ item, role, option }) {
    if (!item) return null;
    return (
        <div className="min-w-0 rounded-2xl border border-white bg-white/90 p-3 shadow-sm">
            <div className="flex aspect-[4/3] min-h-28 items-center justify-center rounded-xl bg-gradient-to-br from-pink-50 via-white to-cyan-50 p-2">
                <img src={item.image_url} alt={item.originalName || item.category} className="max-h-full max-w-full object-contain" />
            </div>
            <p className="mt-2 text-[11px] font-black uppercase tracking-wide text-pink-500">{role}</p>
            <p className="text-base font-black leading-5 text-gray-950">{cleanLabel(option, 'category', item.category, categoryFallback)}</p>
            <p className="mt-1 text-xs font-bold leading-5 text-gray-500">
                {cleanLabel(option, 'style', item.style, styleFallback)} · {cleanLabel(option, 'colorFamily', item.color_family, colorFallback)}
            </p>
        </div>
    );
}

function ChecklistRow({ item, checked, onToggle, option }) {
    const label = item.label || cleanLabel(option, 'category', item.category, categoryFallback);
    return (
        <button
            type="button"
            onClick={onToggle}
            className={`flex w-full items-center gap-3 rounded-2xl border p-2 text-left transition ${
                checked ? 'border-emerald-100 bg-emerald-50' : 'border-white bg-white/80 hover:border-pink-100 hover:bg-pink-50'
            }`}
        >
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${checked ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-200 bg-white text-transparent'}`}>
                <Check className="h-3.5 w-3.5" />
            </span>
            {item.image_url && (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
                    <img src={item.image_url} alt={label} className="max-h-full max-w-full object-contain" />
                </span>
            )}
            <span className="min-w-0 flex-1">
                <span className="block text-sm font-black leading-5 text-gray-900">{label}</span>
                <span className="block text-xs font-semibold leading-4 text-gray-500">
                    {item.note || `${cleanLabel(option, 'style', item.style, styleFallback)} · ${cleanLabel(option, 'colorFamily', item.color_family, colorFallback)}`}
                </span>
            </span>
        </button>
    );
}

export default function PackingList() {
    const { user, token, loading: authLoading } = useAuth();
    const { option } = useI18n();
    const [destinationId, setDestinationId] = useState('quy-nhon');
    const [customDestination, setCustomDestination] = useState('');
    const [days, setDays] = useState(3);
    const [startDate, setStartDate] = useState(todayInputValue);
    const [tripType, setTripType] = useState('city');
    const [customOccasion, setCustomOccasion] = useState('');
    const [result, setResult] = useState(null);
    const [checked, setChecked] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
    const destination = destinations.find(item => item.id === destinationId) || destinations[0];
    const customDestinationActive = customDestination.trim().length > 0;

    useEffect(() => {
        setChecked({});
    }, [result]);

    if (authLoading) {
        return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    }
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    const generatePacking = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/packing/generate', {
                destination,
                customDestination,
                days,
                startDate,
                tripType,
                customOccasion
            }, { headers: authHeaders });
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tạo kế hoạch xếp hành lý.');
        } finally {
            setLoading(false);
        }
    };

    const allChecklist = result
        ? [
            ...result.packingList.flatMap(group => group.items.map(item => ({ ...item, group: group.group }))),
            ...result.essentials.map(item => ({ ...item, group: 'Vật dụng thêm' }))
        ]
        : [];
    const checkedCount = allChecklist.filter(item => checked[itemKey(item)]).length;

    return (
        <div className="mx-auto max-w-[1240px] px-4 py-5">
            <header className="mb-4 rounded-3xl border border-white/80 bg-white/78 p-5 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <Briefcase className="h-4 w-4" />
                            Packing List
                        </div>
                        <h1 className="mt-2 text-3xl font-black tracking-tight text-gray-950 md:text-4xl">Kế hoạch xếp hành lý</h1>
                        <p className="mt-1 max-w-3xl text-sm font-semibold leading-6 text-gray-600">
                            Nhập số ngày đi và điểm đến, hệ thống sẽ chọn các outfit tối ưu từ tủ đồ, gom món cần mang và thêm đồ dự phòng theo thời tiết.
                        </p>
                    </div>
                    <div className="rounded-2xl bg-gray-950 px-4 py-3 text-white shadow-lg">
                        <p className="text-xs font-black uppercase tracking-wide text-white/55">Mục tiêu</p>
                        <p className="text-lg font-black">Vali gọn · đủ outfit</p>
                    </div>
                </div>
            </header>

            <section className="fashion-panel mb-4 rounded-3xl p-4">
                <div className="grid gap-3 xl:grid-cols-[1fr_170px] xl:items-end">
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                        <label className="block">
                            <span className="mb-1 block text-xs font-black uppercase tracking-wide text-gray-500">Điểm đến</span>
                            <select
                                value={destinationId}
                                onChange={(e) => setDestinationId(e.target.value)}
                                disabled={customDestinationActive}
                                className="fashion-input h-11 w-full rounded-2xl px-3 text-sm font-black disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-70"
                            >
                                {destinations.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
                            </select>
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-black uppercase tracking-wide text-gray-500">Điểm đến khác</span>
                            <div className="relative">
                                <input
                                    value={customDestination}
                                    onChange={(e) => setCustomDestination(e.target.value)}
                                    placeholder="Ví dụ: Huế, Phú Quốc..."
                                    className="fashion-input h-11 w-full rounded-2xl px-3 pr-28 text-sm font-bold"
                                />
                                {customDestinationActive && (
                                    <button
                                        type="button"
                                        onClick={() => setCustomDestination('')}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-gray-950 px-3 py-1 text-[11px] font-black text-white shadow-sm"
                                    >
                                        Dùng có sẵn
                                    </button>
                                )}
                            </div>
                            {customDestinationActive && (
                                <p className="mt-1 text-[11px] font-bold text-pink-600">Đang dùng điểm đến tự nhập, dropdown đã tạm khóa.</p>
                            )}
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-black uppercase tracking-wide text-gray-500">Ngày bắt đầu</span>
                            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="fashion-input h-11 w-full rounded-2xl px-3 text-sm font-black" />
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-black uppercase tracking-wide text-gray-500">Số ngày</span>
                            <input type="number" min="1" max="14" value={days} onChange={(e) => setDays(e.target.value)} className="fashion-input h-11 w-full rounded-2xl px-3 text-sm font-black" />
                        </label>
                    </div>
                    <button onClick={generatePacking} disabled={loading} className="fashion-button flex h-11 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-black shadow-lg disabled:opacity-60">
                        {loading ? <Loader className="h-5 w-5 animate-spin" /> : <PackageCheck className="h-5 w-5" />}
                        Tạo vali
                    </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                    {tripTypes.map(item => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setTripType(item.id)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-black shadow-sm transition ${
                                tripType === item.id ? 'border-gray-950 bg-gray-950 text-white' : 'border-pink-100 bg-white text-gray-700 hover:border-pink-200 hover:text-pink-600'
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                    <input
                        value={customOccasion}
                        onChange={(e) => setCustomOccasion(e.target.value)}
                        placeholder="Ghi chú dịp đi: họp lớp, đi biển, gặp khách hàng..."
                        className="fashion-input h-9 min-w-[260px] flex-1 rounded-full px-4 text-xs font-bold"
                    />
                </div>
            </section>

            {error && <div className="mb-4 rounded-2xl border border-red-100 bg-red-50 p-3 text-sm font-bold text-red-600">{error}</div>}

            {!result && !loading && (
                <section className="fashion-panel rounded-3xl p-10 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-pink-50 text-pink-500">
                        <Briefcase className="h-8 w-8" />
                    </div>
                    <h2 className="text-2xl font-black text-gray-950">Chuẩn bị vali trong một lần bấm</h2>
                    <p className="mx-auto mt-2 max-w-2xl text-sm font-semibold leading-6 text-gray-500">
                        Chức năng này dùng tủ đồ hiện có để chọn outfit theo từng ngày, tự giảm món trùng lặp và nhắc thêm vật dụng cần thiết cho chuyến đi.
                    </p>
                </section>
            )}

            {result && (
                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <main className="min-w-0 space-y-4">
                        <section className="grid gap-3 md:grid-cols-3">
                            <div className="rounded-3xl border border-white bg-white/82 p-4 shadow-sm">
                                <MapPin className="mb-3 h-5 w-5 text-pink-500" />
                                <p className="text-xs font-black uppercase text-gray-400">Điểm đến</p>
                                <p className="text-xl font-black text-gray-950">{result.destination}</p>
                            </div>
                            <div className="rounded-3xl border border-white bg-white/82 p-4 shadow-sm">
                                <CalendarDays className="mb-3 h-5 w-5 text-indigo-500" />
                                <p className="text-xs font-black uppercase text-gray-400">Lịch trình</p>
                                <p className="text-xl font-black text-gray-950">{result.days} ngày</p>
                            </div>
                            <div className="rounded-3xl border border-cyan-100 bg-cyan-50/80 p-4 shadow-sm">
                                {result.weatherSummary?.hasRain ? <CloudRain className="mb-3 h-5 w-5 text-cyan-700" /> : <CloudSun className="mb-3 h-5 w-5 text-cyan-700" />}
                                <p className="text-xs font-black uppercase text-cyan-700/70">Thời tiết</p>
                                <p className="text-xl font-black text-cyan-950">{result.weatherSummary?.label}</p>
                            </div>
                        </section>

                        <section className="fashion-panel rounded-3xl p-4">
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <h2 className="flex items-center gap-2 text-2xl font-black text-gray-950">
                                    <Shirt className="h-6 w-6 text-pink-500" />
                                    Outfit theo ngày
                                </h2>
                                <span className="rounded-full bg-pink-50 px-3 py-1.5 text-xs font-black text-pink-600">
                                    {result.outfits.length} bộ
                                </span>
                            </div>
                            <div className="grid gap-3">
                                {result.outfits.map(outfit => (
                                    <article key={`${outfit.day}-${outfit.date}`} className="rounded-3xl border border-gray-100 bg-white/78 p-3 shadow-sm">
                                        <div className="mb-3 flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-xs font-black uppercase tracking-wide text-pink-500">Ngày {outfit.day}</p>
                                                <h3 className="text-lg font-black text-gray-950">{formatDate(outfit.date)}</h3>
                                            </div>
                                            <div className="text-right">
                                                <span className="inline-flex rounded-full bg-gray-950 px-3 py-1 text-xs font-black text-white">{outfit.score}/100</span>
                                                <p className="mt-1 text-xs font-bold text-gray-500">{weatherLabel(outfit.weather)}</p>
                                            </div>
                                        </div>
                                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                            <ItemTile item={outfit.top} role="Phần trên" option={option} />
                                            <ItemTile item={outfit.bottom} role="Phần dưới" option={option} />
                                            <ItemTile item={outfit.outer} role="Lớp ngoài" option={option} />
                                            <ItemTile item={outfit.shoe} role="Giày" option={option} />
                                        </div>
                                        <p className="mt-3 rounded-2xl bg-gray-50 p-3 text-xs font-semibold leading-5 text-gray-600">{outfit.reason}</p>
                                    </article>
                                ))}
                            </div>
                        </section>
                    </main>

                    <aside className="space-y-4 xl:sticky xl:top-5 xl:self-start">
                        <section className="fashion-panel rounded-3xl p-4">
                            <div className="mb-3 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-black uppercase tracking-wide text-pink-500">Checklist vali</p>
                                    <h2 className="text-2xl font-black text-gray-950">{checkedCount}/{allChecklist.length}</h2>
                                </div>
                                <PackageCheck className="h-8 w-8 text-pink-500" />
                            </div>
                            <div className="max-h-[520px] space-y-4 overflow-y-auto pr-1">
                                {result.packingList.map(group => (
                                    <div key={group.group}>
                                        <div className="mb-2 flex items-center justify-between">
                                            <h3 className="text-sm font-black text-gray-900">{group.group}</h3>
                                            <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] font-black text-gray-500">{group.count}</span>
                                        </div>
                                        <div className="space-y-2">
                                            {group.items.length === 0 ? (
                                                <p className="rounded-2xl bg-gray-50 p-3 text-xs font-bold text-gray-400">Không cần thêm nhóm này.</p>
                                            ) : group.items.map(item => (
                                                <ChecklistRow
                                                    key={itemKey(item)}
                                                    item={item}
                                                    checked={Boolean(checked[itemKey(item)])}
                                                    onToggle={() => setChecked(prev => ({ ...prev, [itemKey(item)]: !prev[itemKey(item)] }))}
                                                    option={option}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                <div>
                                    <div className="mb-2 flex items-center gap-2">
                                        <Umbrella className="h-4 w-4 text-cyan-600" />
                                        <h3 className="text-sm font-black text-gray-900">Vật dụng thêm</h3>
                                    </div>
                                    <div className="space-y-2">
                                        {result.essentials.map(item => (
                                            <ChecklistRow
                                                key={item.label}
                                                item={item}
                                                checked={Boolean(checked[item.label])}
                                                onToggle={() => setChecked(prev => ({ ...prev, [item.label]: !prev[item.label] }))}
                                                option={option}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-3xl border border-pink-100 bg-pink-50/70 p-4 shadow-sm">
                            <p className="mb-2 text-xs font-black uppercase tracking-wide text-pink-500">Gợi ý xếp vali</p>
                            <div className="space-y-2">
                                {result.tips.map(tip => (
                                    <p key={tip} className="flex gap-2 rounded-2xl bg-white/80 p-3 text-sm font-bold leading-5 text-gray-700">
                                        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-pink-500" />
                                        {tip}
                                    </p>
                                ))}
                            </div>
                        </section>
                    </aside>
                </div>
            )}
        </div>
    );
}
