import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { categories, colorFamilies, fits, lengths, occasions, patterns, seasons, styles } from '../i18n/options';
import { displayMaterial } from '../utils/metadataLabels';
import {
    Calendar,
    Filter,
    Heart,
    Loader,
    Palette,
    RefreshCw,
    Save,
    Search,
    Shirt,
    Sparkles,
    Star,
    Tag,
    Trash2,
    X
} from 'lucide-react';

const emptyFilters = {
    search: '',
    category: '',
    style: '',
    occasion: '',
    color_family: '',
    season: '',
    favorite: ''
};

function SelectField({ label, name, value, options, onChange, labelGroup }) {
    const { option } = useI18n();
    const cleanLabels = {
        category: 'Loại đồ',
        style: 'Phong cách',
        occasion: 'Dịp mặc',
        color_family: 'Nhóm màu',
        pattern: 'Họa tiết',
        season: 'Mùa',
        fit: 'Form',
        length: 'Độ dài'
    };
    const displayLabel = cleanLabels[name] || label;
    return (
        <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-gray-500">{displayLabel}</span>
            <select
                name={name}
                value={value || ''}
                onChange={onChange}
                className="fashion-input w-full rounded-2xl px-3 py-2.5 text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-pink-300"
            >
                {options.map(item => (
                    <option key={item} value={item}>{labelGroup ? option(labelGroup, item) : item}</option>
                ))}
            </select>
        </label>
    );
}

function StatTile({ label, value, dark }) {
    return (
        <div className={`${dark ? 'bg-gray-950 text-white' : 'bg-white/75 text-gray-950'} rounded-2xl border border-white/80 px-3 py-2.5 shadow-sm`}>
            <p className={`truncate text-[11px] font-bold uppercase tracking-wide ${dark ? 'text-white/60' : 'text-gray-500'}`}>{label}</p>
            <p className="mt-0.5 text-xl font-black">{value}</p>
        </div>
    );
}

export default function Wardrobe() {
    const { user, token, loading: authLoading } = useAuth();
    const { t, option } = useI18n();
    const [items, setItems] = useState([]);
    const [stats, setStats] = useState(null);
    const [filteredTotal, setFilteredTotal] = useState(0);
    const [pagination, setPagination] = useState({ page: 1, limit: 12, totalPages: 1, hasPrev: false, hasNext: false });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);
    const [editForm, setEditForm] = useState(null);
    const [filters, setFilters] = useState(emptyFilters);

    const fetchWardrobe = async (nextFilters = filters, nextPage = pagination.page) => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                ...Object.fromEntries(Object.entries(nextFilters).filter(([, value]) => value !== '')),
                page: nextPage,
                limit: pagination.limit
            };
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/wardrobe', {
                headers: { Authorization: `Bearer ${token}` },
                params
            });
            setItems(res.data.items || []);
            setStats(res.data.stats || null);
            setFilteredTotal(res.data.filteredTotal || 0);
            setPagination(res.data.pagination || { page: nextPage, limit: pagination.limit, totalPages: 1, hasPrev: false, hasNext: false });
        } catch (err) {
            console.error('Wardrobe load error:', err);
            setError(t('wardrobe.loadError'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && token) fetchWardrobe();
    }, [user, token]);

    const openItem = (item) => {
        setSelectedItem(item);
        setEditForm({
            category: item.category || 'Tops',
            style: item.style || 'Casual',
            occasion: item.occasion || 'Hang ngay',
            color_family: item.color_family || 'Trung tinh',
            hex_color: item.hex_colors?.[0] || '#111827',
            pattern: item.pattern || 'Tron',
            season: item.season || 'Bon mua',
            material: displayMaterial(item.material),
            fit: item.fit || 'Regular',
            length: item.length || 'Vua',
            warmth_level: item.warmth_level || 2
        });
    };

    const handleFilterChange = (e) => {
        const nextFilters = { ...filters, [e.target.name]: e.target.value };
        setFilters(nextFilters);
        fetchWardrobe(nextFilters, 1);
    };

    const clearFilters = () => {
        setFilters(emptyFilters);
        fetchWardrobe(emptyFilters, 1);
    };

    const goToPage = (page) => {
        const nextPage = Math.min(Math.max(1, page), pagination.totalPages || 1);
        fetchWardrobe(filters, nextPage);
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!selectedItem || !editForm) return;
        setSaving(true);
        setError(null);
        try {
            const res = await axios.put(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/wardrobe/${selectedItem._id}`, editForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const updatedItem = res.data.item;
            setSelectedItem(updatedItem);
            setItems(prev => prev.map(item => item._id === updatedItem._id ? updatedItem : item));
            fetchWardrobe();
        } catch (err) {
            setError(err.response?.data?.error || t('wardrobe.updateError'));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, e) => {
        if (e) e.stopPropagation();
        if (!window.confirm(t('wardrobe.deleteConfirm'))) return;
        try {
            await axios.delete(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/wardrobe/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setItems(items.filter(item => item._id !== id));
            if (selectedItem && selectedItem._id === id) {
                setSelectedItem(null);
                setEditForm(null);
            }
            fetchWardrobe();
        } catch {
            alert(t('wardrobe.deleteError'));
        }
    };

    const handleFavorite = async (item, e) => {
        if (e) e.stopPropagation();
        try {
            const res = await axios.put(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/wardrobe/${item._id}/favorite`, {
                isFavorite: !item.isFavorite
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const updatedItem = res.data.item;
            setItems(prev => prev.map(entry => entry._id === updatedItem._id ? updatedItem : entry));
            setSelectedItem(prev => prev?._id === updatedItem._id ? updatedItem : prev);
            setStats(prev => prev ? {
                ...prev,
                favorites: Math.max(0, (prev.favorites || 0) + (updatedItem.isFavorite ? 1 : -1))
            } : prev);
        } catch {
            alert(t('wardrobe.favoriteError'));
        }
    };

    if (authLoading) {
        return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    }
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    return (
        <div className="mx-auto max-w-[1180px] px-4 py-4 font-sans">
            <header className="mb-3 rounded-2xl border border-white/80 bg-white/78 px-4 py-3 shadow-sm backdrop-blur">
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_132px] lg:items-center">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-bold text-pink-600">
                            <Sparkles className="h-4 w-4" />
                            {t('wardrobe.badge')}
                        </div>
                        <h1 className="mt-1.5 text-2xl font-black tracking-tight text-gray-950 md:text-[1.7rem]">{t('wardrobe.title', { name: user.name })}</h1>
                        <p className="mt-0.5 max-w-2xl text-sm font-semibold text-gray-600">{t('wardrobe.subtitle')}</p>
                    </div>

                    <div>
                        <StatTile label={t('wardrobe.total')} value={stats?.total || 0} />
                    </div>
                </div>
            </header>

            {error && (
                <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-4 font-semibold text-red-600 shadow-sm">
                    {error}
                </div>
            )}

            <section className="fashion-panel mb-4 rounded-2xl px-4 py-3">
                <div className="mb-2 flex items-center gap-2">
                    <Filter className="h-5 w-5 text-pink-500" />
                    <h2 className="text-lg font-black text-gray-950">{t('wardrobe.filters')}</h2>
                    <button onClick={() => fetchWardrobe(filters, pagination.page)} className="ml-auto inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-sm font-bold text-pink-600 shadow-sm">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> {t('common.refresh')}
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-[1.6fr_repeat(5,minmax(118px,1fr))_88px]">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <input
                            name="search"
                            value={filters.search}
                            onChange={handleFilterChange}
                            placeholder={t('wardrobe.searchPlaceholder')}
                            className="fashion-input h-10 w-full rounded-2xl py-2 pl-9 pr-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-pink-300"
                        />
                    </div>
                    <select name="category" value={filters.category} onChange={handleFilterChange} className="fashion-input h-10 rounded-2xl px-3 py-2 text-sm font-semibold">
                        <option value="">{t('wardrobe.allCategory')}</option>
                        {categories.map(item => <option key={item} value={item}>{option('category', item)}</option>)}
                    </select>
                    <select name="style" value={filters.style} onChange={handleFilterChange} className="fashion-input h-10 rounded-2xl px-3 py-2 text-sm font-semibold">
                        <option value="">{t('wardrobe.allStyle')}</option>
                        {styles.map(item => <option key={item} value={item}>{option('style', item)}</option>)}
                    </select>
                    <select name="occasion" value={filters.occasion} onChange={handleFilterChange} className="fashion-input h-10 rounded-2xl px-3 py-2 text-sm font-semibold">
                        <option value="">{t('wardrobe.allOccasion')}</option>
                        {occasions.map(item => <option key={item} value={item}>{option('occasion', item)}</option>)}
                    </select>
                    <select name="color_family" value={filters.color_family} onChange={handleFilterChange} className="fashion-input h-10 min-w-0 rounded-2xl px-3 py-2 text-sm font-semibold">
                        <option value="">{t('wardrobe.allColor')}</option>
                        {colorFamilies.map(item => <option key={item} value={item}>{option('colorFamily', item)}</option>)}
                    </select>
                    <select name="season" value={filters.season} onChange={handleFilterChange} className="fashion-input h-10 min-w-0 rounded-2xl px-3 py-2 text-sm font-semibold">
                        <option value="">Tất cả mùa</option>
                        {seasons.map(item => <option key={item} value={item}>{option('season', item)}</option>)}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                        <button onClick={clearFilters} title={t('common.clear')} className="h-10 rounded-2xl border border-white/70 bg-white/70 px-2 text-sm font-bold text-gray-700 shadow-sm hover:bg-white">
                            <X className="mx-auto h-4 w-4" />
                        </button>
                        <button
                            onClick={() => {
                                const nextFilters = { ...filters, favorite: filters.favorite === 'true' ? '' : 'true' };
                                setFilters(nextFilters);
                                fetchWardrobe(nextFilters, 1);
                            }}
                            title={t('wardrobe.favorite')}
                            className={`inline-flex h-10 items-center justify-center rounded-2xl px-2 text-sm font-black shadow-sm transition-all ${filters.favorite === 'true' ? 'bg-rose-500 text-white' : 'bg-white/70 text-gray-700 hover:bg-white'}`}
                        >
                            <Heart className={`h-4 w-4 ${filters.favorite === 'true' ? 'fill-white' : ''}`} />
                        </button>
                    </div>
                </div>
            </section>

            {loading && items.length === 0 ? (
                <div className="flex justify-center py-20"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>
            ) : items.length === 0 ? (
                <div className="fashion-panel rounded-2xl py-14 text-center">
                    <Shirt className="mx-auto mb-4 h-16 w-16 text-pink-200" />
                    <p className="text-xl font-black text-gray-800">{t('wardrobe.emptyTitle')}</p>
                    <p className="mt-2 text-gray-500">{t('wardrobe.emptySubtitle')}</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {items.map(item => (
                            <article
                                key={item._id}
                                onClick={() => openItem(item)}
                                className="group fashion-card cursor-pointer overflow-hidden rounded-[1.35rem] p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                            >
                                <div className="relative aspect-[5/6] overflow-hidden rounded-[1rem] bg-gradient-to-br from-pink-50 via-white to-cyan-50">
                                    <img src={item.image_url} alt={item.originalName} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                    <div className="absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1 text-xs font-black text-gray-900 shadow-sm backdrop-blur">
                                        {option('category', item.category)}
                                    </div>
                                    <button
                                        onClick={(e) => handleFavorite(item, e)}
                                        className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full shadow-sm backdrop-blur transition-all ${item.isFavorite ? 'bg-rose-500 text-white' : 'bg-white/85 text-gray-700 hover:bg-rose-50 hover:text-rose-500'}`}
                                        title="Yêu thích"
                                    >
                                        <Heart className={`h-5 w-5 ${item.isFavorite ? 'fill-white' : ''}`} />
                                    </button>
                                    {item.hex_colors?.[0] && (
                                        <div className="absolute bottom-3 right-3 h-10 w-10 rounded-full border-4 border-white shadow-lg" style={{ backgroundColor: item.hex_colors[0] }} />
                                    )}
                                </div>
                                <div className="px-2 pb-1 pt-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-lg font-black text-gray-950">{option('style', item.style)}</p>
                                            <p className="truncate text-sm font-semibold text-gray-500">{option('occasion', item.occasion)}</p>
                                        </div>
                                        <span className="rounded-full bg-pink-50 px-2 py-1 text-xs font-bold text-pink-600">
                                            {option('colorFamily', item.color_family)}
                                        </span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/72 px-4 py-3 shadow-sm backdrop-blur sm:flex-row">
                        <p className="text-sm font-bold text-gray-500">
                            Trang <span className="text-gray-950">{pagination.page}</span> / {pagination.totalPages} · {filteredTotal} món
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => goToPage(pagination.page - 1)}
                                disabled={!pagination.hasPrev || loading}
                                className="rounded-full bg-white px-4 py-2 text-sm font-black text-gray-700 shadow-sm disabled:cursor-not-allowed disabled:opacity-45"
                            >
                                Trước
                            </button>
                            <button
                                type="button"
                                onClick={() => goToPage(pagination.page + 1)}
                                disabled={!pagination.hasNext || loading}
                                className="rounded-full bg-gray-950 px-4 py-2 text-sm font-black text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-45"
                            >
                                Sau
                            </button>
                        </div>
                    </div>
                </>
            )}

            {selectedItem && editForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/70 p-4 backdrop-blur-sm" onClick={() => setSelectedItem(null)}>
                    <div
                        className="fashion-panel relative grid max-h-[90vh] w-full max-w-6xl grid-cols-1 overflow-hidden rounded-[2rem] shadow-2xl md:grid-cols-[0.92fr_1.08fr]"
                        onClick={e => e.stopPropagation()}
                    >
                        <button onClick={() => setSelectedItem(null)} className="absolute right-4 top-4 z-10 rounded-full bg-white/85 p-2 shadow-sm transition-colors hover:bg-white">
                            <X className="h-5 w-5 text-gray-700" />
                        </button>

                        <div className="relative flex min-h-[320px] items-center justify-center bg-gradient-to-br from-pink-50 via-white to-cyan-50 md:min-h-[650px]">
                            <img src={selectedItem.image_url} alt="Chi tiết món đồ" className="max-h-[650px] h-full w-full object-contain p-6" />
                            <div className="absolute bottom-6 left-6 rounded-full bg-white/85 px-4 py-2 text-sm font-bold text-gray-900 shadow-sm backdrop-blur">
                                {option('category', selectedItem.category)}
                            </div>
                            {selectedItem.hex_colors?.[0] && (
                                <div className="absolute bottom-6 right-6 h-12 w-12 rounded-full border-4 border-white shadow-lg" style={{ backgroundColor: selectedItem.hex_colors[0] }} />
                            )}
                        </div>

                        <div className="overflow-y-auto bg-white/86 p-6 md:p-8">
                            <p className="text-sm font-bold uppercase tracking-wider text-pink-500">{t('wardrobe.editBadge')}</p>
                            <h2 className="mt-2 text-3xl font-black text-gray-950">Chi tiết món đồ</h2>

                            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
                                <SelectField label="Loại đồ" name="category" value={editForm.category} options={categories} labelGroup="category" onChange={handleEditChange} />
                                <SelectField label="Phong cách" name="style" value={editForm.style} options={styles} labelGroup="style" onChange={handleEditChange} />
                                <SelectField label="Dịp mặc" name="occasion" value={editForm.occasion} options={occasions} labelGroup="occasion" onChange={handleEditChange} />
                                <SelectField label="Nhóm màu" name="color_family" value={editForm.color_family} options={colorFamilies} labelGroup="colorFamily" onChange={handleEditChange} />
                                <SelectField label="Họa tiết" name="pattern" value={editForm.pattern} options={patterns} labelGroup="pattern" onChange={handleEditChange} />
                                <SelectField label="Mùa" name="season" value={editForm.season} options={seasons} labelGroup="season" onChange={handleEditChange} />
                                <SelectField label="Form" name="fit" value={editForm.fit} options={fits} labelGroup="fit" onChange={handleEditChange} />
                                <SelectField label="Độ dài" name="length" value={editForm.length} options={lengths} labelGroup="length" onChange={handleEditChange} />

                                <label className="block">
                                    <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-gray-500">Chất liệu</span>
                                    <input name="material" value={editForm.material} onChange={handleEditChange} className="fashion-input w-full rounded-2xl px-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-pink-300" />
                                </label>

                                <label className="block">
                                    <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-gray-500">Độ ấm</span>
                                    <input name="warmth_level" type="number" min="1" max="5" value={editForm.warmth_level} onChange={handleEditChange} className="fashion-input w-full rounded-2xl px-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-pink-300" />
                                </label>

                                <label className="block md:col-span-2">
                                    <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-gray-500">Màu chính</span>
                                    <div className="flex items-center gap-3">
                                        <input name="hex_color" type="color" value={editForm.hex_color} onChange={handleEditChange} className="h-12 w-20 rounded-2xl border-4 border-white bg-white shadow" />
                                        <span className="text-sm font-bold text-gray-700">{editForm.hex_color}</span>
                                    </div>
                                </label>
                            </div>

                            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
                                {[
                                    [Tag, 'Họa tiết', option('pattern', selectedItem.pattern), 'text-pink-500'],
                                    [Star, 'Phong cách', option('style', selectedItem.style), 'text-purple-500'],
                                    [Calendar, 'Dịp mặc', option('occasion', selectedItem.occasion), 'text-cyan-500'],
                                    [Palette, 'Màu', option('colorFamily', selectedItem.color_family), 'text-yellow-600']
                                ].map(([Icon, label, value, color]) => (
                                    <div key={label} className="rounded-2xl border border-white/70 bg-white/70 p-3 shadow-sm">
                                        <Icon className={`mb-2 h-5 w-5 ${color}`} />
                                        <p className="text-xs font-bold uppercase text-gray-400">{label}</p>
                                        <p className="truncate text-sm font-black text-gray-900">{value}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 flex flex-col gap-3 md:flex-row">
                                <button onClick={handleSave} disabled={saving} className="fashion-button flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 font-bold disabled:opacity-60">
                                    <Save className="h-5 w-5" /> {saving ? t('wardrobe.saving') : t('wardrobe.save')}
                                </button>
                                <button onClick={(e) => handleFavorite(selectedItem, e)} className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 font-bold transition-colors ${selectedItem.isFavorite ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-rose-50 text-rose-600 hover:bg-rose-100'}`}>
                                    <Heart className={`h-5 w-5 ${selectedItem.isFavorite ? 'fill-white' : ''}`} /> {selectedItem.isFavorite ? t('wardrobe.favoriteOn') : t('wardrobe.favoriteOff')}
                                </button>
                                <button onClick={(e) => handleDelete(selectedItem._id, e)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-600 transition-colors hover:bg-red-100">
                                    <Trash2 className="h-5 w-5" /> {t('wardrobe.delete')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
