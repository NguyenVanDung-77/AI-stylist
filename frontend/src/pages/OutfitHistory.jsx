import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { CalendarCheck, Heart, Loader, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

export default function OutfitHistory() {
    const { user, token, loading: authLoading } = useAuth();
    const { option } = useI18n();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    const fetchHistory = async () => {
        if (!token) return;
        setLoading(true);
        setError('');
        try {
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/history', { headers: authHeaders });
            setHistory(res.data.outfits || []);
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tải lịch sử outfit.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [token]);

    if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    const markWorn = async (id) => {
        try {
            const res = await axios.put(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/history/${id}/worn`, {}, { headers: authHeaders });
            setHistory(prev => prev.map(item => item._id === id ? res.data.outfit : item));
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể đánh dấu đã mặc.');
        }
    };

    const toggleFavorite = async (item) => {
        try {
            const res = await axios.put(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/history/${item._id}/favorite`, {
                isFavorite: !item.isFavorite
            }, { headers: authHeaders });
            setHistory(prev => prev.map(historyItem => historyItem._id === item._id ? res.data.outfit : historyItem));
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể cập nhật yêu thích.');
        }
    };

    const deleteHistory = async (id) => {
        if (!window.confirm('Xoá outfit này khỏi lịch sử?')) return;
        try {
            await axios.delete(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/recommendation/history/${id}`, { headers: authHeaders });
            setHistory(prev => prev.filter(item => item._id !== id));
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể xoá outfit.');
        }
    };

    return (
        <div className="mx-auto max-w-[1180px] px-4 py-5">
            <header className="mb-4 rounded-2xl border border-white/80 bg-white/78 p-4 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <Sparkles className="h-4 w-4" />
                            Outfit đã lưu
                        </div>
                        <h1 className="mt-2 text-2xl font-black tracking-tight text-gray-950 md:text-3xl">Lịch sử outfit</h1>
                        <p className="mt-1 max-w-2xl text-sm font-semibold text-gray-600">Xem lại, đánh dấu đã mặc, yêu thích hoặc xoá các outfit đã lưu.</p>
                    </div>
                    <button onClick={fetchHistory} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/80 px-4 py-2.5 text-sm font-black text-pink-600 shadow-sm hover:bg-white">
                        <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                        Làm mới
                    </button>
                </div>
            </header>

            {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 font-bold text-red-600">{error}</div>}

            {loading ? (
                <div className="flex justify-center py-20"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>
            ) : history.length === 0 ? (
                <section className="fashion-panel rounded-2xl p-12 text-center">
                    <Sparkles className="mx-auto mb-4 h-14 w-14 text-pink-300" />
                    <h2 className="text-2xl font-black text-gray-950">Chưa có outfit nào được lưu</h2>
                    <p className="mt-2 font-semibold text-gray-500">Tạo outfit rồi bấm lưu để xem lại ở đây.</p>
                </section>
            ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {history.map(item => (
                        <article key={item._id} className="fashion-panel rounded-2xl p-4">
                            <div className="mb-4 flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-black uppercase tracking-wide text-pink-500">{option('occasion', item.occasion) || item.occasion}</p>
                                    <h2 className="mt-1 text-xl font-black text-gray-950">Score {item.scores?.totalScore || 0}</h2>
                                    {item.wornDate && <p className="mt-1 text-xs font-bold text-green-700">Đã mặc: {new Date(item.wornDate).toLocaleDateString()}</p>}
                                </div>
                                <button onClick={() => toggleFavorite(item)} className={`rounded-full p-2 ${item.isFavorite ? 'bg-pink-50 text-pink-600' : 'bg-gray-50 text-gray-400'}`}>
                                    <Heart className="h-5 w-5" fill={item.isFavorite ? 'currentColor' : 'none'} />
                                </button>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                {[item.top, item.bottom, item.shoes].filter(Boolean).map(piece => (
                                    <div key={piece._id} className="flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br from-pink-50 via-white to-cyan-50 p-2 shadow-sm">
                                        <img src={piece.image_url} alt={piece.category} className="max-h-full max-w-full object-contain" />
                                    </div>
                                ))}
                            </div>

                            {item.explanation && <p className="mt-4 line-clamp-3 text-sm font-semibold leading-6 text-gray-600">{item.explanation}</p>}

                            <div className="mt-4 flex gap-2">
                                <button onClick={() => markWorn(item._id)} className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100">
                                    <CalendarCheck className="h-4 w-4" /> Đã mặc
                                </button>
                                <button onClick={() => deleteHistory(item._id)} className="inline-flex items-center justify-center gap-1 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100">
                                    <Trash2 className="h-4 w-4" /> Xoá
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
