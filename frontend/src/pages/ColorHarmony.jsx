import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Heart, Loader, Palette, RefreshCw, Sparkles, Shirt, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

function ItemPicker({ title, items, value, onChange }) {
    const selected = items.find(item => item._id === value);
    const { t, option } = useI18n();
    const [pickerOpen, setPickerOpen] = useState(false);

    const chooseItem = (itemId) => {
        onChange(itemId);
        setPickerOpen(false);
    };

    return (
        <section className="fashion-panel rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-black uppercase tracking-wide text-pink-500">{title}</p>
                    <h2 className="text-lg font-black text-gray-950">{selected ? option('category', selected.category) : t('common.chooseItem')}</h2>
                </div>
                {selected?.hex_colors?.[0] && (
                    <span className="h-10 w-10 rounded-full border-4 border-white shadow-lg" style={{ backgroundColor: selected.hex_colors[0] }} />
                )}
            </div>

            <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="fashion-input mb-3 flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left font-bold text-gray-800 transition hover:border-pink-200 hover:bg-white focus:outline-none focus:ring-2 focus:ring-pink-300"
            >
                <span className="truncate">
                    {selected
                        ? `${option('category', selected.category)} - ${option('style', selected.style)} - ${option('colorFamily', selected.color_family)}`
                        : t('color.pickFromWardrobe')}
                </span>
                <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">Chọn ảnh</span>
            </button>

            <div className="flex h-[300px] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-pink-50 via-white to-cyan-50 p-3">
                {selected ? (
                    <img src={selected.image_url} alt={selected.originalName} className="max-h-full max-w-full object-contain" />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center text-gray-400">
                        <Shirt className="mb-3 h-12 w-12" />
                        <p className="font-bold">{t('color.noSelection')}</p>
                    </div>
                )}
            </div>

            {pickerOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/35 px-4 py-6 backdrop-blur-sm">
                    <div className="max-h-[86vh] w-full max-w-5xl overflow-hidden rounded-[1.6rem] border border-white/80 bg-white shadow-[0_30px_120px_rgba(15,23,42,0.28)]">
                        <div className="flex items-start justify-between gap-4 border-b border-gray-100 p-5">
                            <div>
                                <p className="text-xs font-black uppercase tracking-wide text-pink-500">{title}</p>
                                <h3 className="mt-1 text-2xl font-black text-gray-950">Chọn món từ tủ đồ</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPickerOpen(false)}
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-500 transition hover:bg-gray-100 hover:text-gray-950"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="grid max-h-[68vh] gap-3 overflow-y-auto p-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
                            {items.map(item => {
                                const active = item._id === value;
                                return (
                                    <button
                                        key={item._id}
                                        type="button"
                                        onClick={() => chooseItem(item._id)}
                                        className={`rounded-[1.2rem] border bg-white p-2 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${
                                            active ? 'border-pink-400 ring-4 ring-pink-100' : 'border-gray-100'
                                        }`}
                                    >
                                        <div className="flex aspect-[4/5] items-center justify-center rounded-[1rem] bg-gradient-to-br from-pink-50 via-white to-cyan-50 p-2">
                                            <img src={item.image_url} alt={item.originalName} className="max-h-full max-w-full object-contain" />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default function ColorHarmony() {
    const { user, token, loading: authLoading } = useAuth();
    const { t, option } = useI18n();
    const [items, setItems] = useState([]);
    const [firstId, setFirstId] = useState('');
    const [secondId, setSecondId] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [checking, setChecking] = useState(false);
    const [error, setError] = useState(null);
    const [resultOpen, setResultOpen] = useState(false);

    const ready = useMemo(() => firstId && secondId && firstId !== secondId, [firstId, secondId]);

    const fetchItems = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/wardrobe', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setItems(res.data.items || []);
        } catch {
            setError(t('color.errorLoad'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && token) fetchItems();
    }, [user, token]);

    const checkHarmony = async () => {
        if (!ready) return;
        setChecking(true);
        setError(null);
        try {
            const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/color/harmony', {
                firstItemId: firstId,
                secondItemId: secondId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setResult(res.data);
            setResultOpen(true);
        } catch (err) {
            setError(err.response?.data?.error || t('color.errorCheck'));
        } finally {
            setChecking(false);
        }
    };

    if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    const resultItems = result?.items || [];
    const labelKey = result?.score >= 92 ? 'excellent' : result?.score >= 78 ? 'good' : result?.score >= 60 ? 'ok' : 'risky';
    const tipKeys = result?.score >= 92
        ? ['color.tip.excellent1', 'color.tip.excellent2']
        : result?.score >= 78
            ? ['color.tip.good1', 'color.tip.good2']
            : result?.score >= 60
                ? ['color.tip.ok1', 'color.tip.ok2']
                : ['color.tip.risky1', 'color.tip.risky2'];
    const localExplanation = result ? t('color.explanation', {
        firstCategory: option('category', resultItems[0]?.category),
        firstColor: option('colorFamily', resultItems[0]?.color_family),
        secondCategory: option('category', resultItems[1]?.category),
        secondColor: option('colorFamily', resultItems[1]?.color_family),
        score: result.score
    }) : '';

    return (
        <div className="mx-auto max-w-[1180px] px-4 py-5">
            <header className="mb-4 rounded-2xl border border-white/80 bg-white/78 p-4 shadow-sm backdrop-blur">
                <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                        <Palette className="h-4 w-4" />
                        {t('color.badge')}
                    </div>
                    <h1 className="mt-2 text-2xl font-black tracking-tight text-gray-950 md:text-3xl">{t('color.title')}</h1>
                    <p className="mt-1 max-w-2xl text-sm font-semibold text-gray-600">{t('color.subtitle')}</p>
                </div>
            </header>

            {error && <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 font-bold text-red-600">{error}</div>}

            {loading ? (
                <div className="flex justify-center py-20"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>
            ) : items.length < 2 ? (
                <section className="fashion-panel rounded-2xl p-10 text-center">
                    <Shirt className="mx-auto mb-4 h-14 w-14 text-pink-300" />
                    <h2 className="text-3xl font-black text-gray-950">{t('color.needTwoTitle')}</h2>
                    <p className="mt-2 font-semibold text-gray-500">{t('color.needTwoSubtitle')}</p>
                    <Link to="/dashboard" className="fashion-button mt-6 inline-flex rounded-2xl px-5 py-3 font-black">{t('color.uploadNow')}</Link>
                </section>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_56px_1fr] lg:items-center">
                        <ItemPicker title={t('color.first')} items={items} value={firstId} onChange={(value) => { setFirstId(value); setResult(null); setResultOpen(false); }} />
                        <div className="flex justify-center">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-950 text-white shadow-xl">
                                <ArrowRight className="h-6 w-6" />
                            </span>
                        </div>
                        <ItemPicker title={t('color.second')} items={items} value={secondId} onChange={(value) => { setSecondId(value); setResult(null); setResultOpen(false); }} />
                    </div>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                        <button
                            onClick={checkHarmony}
                            disabled={!ready || checking}
                            className="fashion-button inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3 font-black disabled:opacity-50"
                        >
                            {checking ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                            {checking ? t('color.checking') : t('color.check')}
                        </button>
                        <button onClick={fetchItems} className="rounded-2xl bg-white/80 px-5 py-3 font-black text-gray-700 shadow-sm hover:bg-white">
                            {t('color.refreshWardrobe')}
                        </button>
                        {result && !resultOpen && (
                            <button
                                onClick={() => setResultOpen(true)}
                                className="rounded-2xl bg-gray-950 px-5 py-3 font-black text-white shadow-sm hover:bg-gray-900"
                            >
                                {t('color.resultTitle')}
                            </button>
                        )}
                    </div>

                    {result && resultOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/35 px-4 py-6 backdrop-blur-sm">
                            <section className="w-full max-w-3xl rounded-[1.6rem] border border-white/80 bg-white p-5 shadow-[0_30px_120px_rgba(15,23,42,0.28)]">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black uppercase tracking-wide text-pink-600">
                                            <Heart className="h-4 w-4 fill-pink-500 text-pink-500" />
                                            {t('color.resultTitle')}
                                        </div>
                                        <h2 className="mt-3 text-2xl font-black text-gray-950">{t(`color.label.${labelKey}`)}</h2>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setResultOpen(false)}
                                        className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-500 transition hover:bg-gray-100 hover:text-gray-950"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>

                                <div className="mt-5 grid gap-5 md:grid-cols-[220px_1fr]">
                                    <div className="rounded-[1.4rem] bg-gray-950 p-5 text-center text-white">
                                        <div
                                            className="mx-auto flex h-36 w-36 items-center justify-center rounded-full p-2"
                                            style={{
                                                background: `conic-gradient(#ec4899 ${result.score * 3.6}deg, rgba(255,255,255,0.14) 0deg)`
                                            }}
                                        >
                                            <div className="flex h-full w-full items-center justify-center rounded-full bg-gray-950">
                                                <div>
                                                    <p className="text-5xl font-black">{result.score}</p>
                                                    <p className="text-sm font-bold text-white/50">/100</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-5 flex justify-center -space-x-3">
                                            {result.colors.map(color => (
                                                <span key={color} className="h-12 w-12 rounded-full border-4 border-gray-950 shadow-lg" style={{ backgroundColor: color }} />
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <p className="rounded-[1.2rem] bg-pink-50 p-4 text-sm font-bold leading-7 text-gray-700">
                                            {localExplanation}
                                        </p>
                                        <div className="mt-4 grid gap-3">
                                            {tipKeys.map((tipKey, index) => (
                                                <div key={tipKey} className="rounded-[1.2rem] border border-gray-100 bg-white p-4 shadow-sm">
                                                    <p className="text-xs font-black uppercase text-pink-500">Tip {index + 1}</p>
                                                    <p className="mt-1 text-sm font-bold leading-6 text-gray-800">{t(tipKey)}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
