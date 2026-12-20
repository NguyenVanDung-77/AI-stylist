import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Sparkles, User, Calendar } from 'lucide-react';

export default function Onboarding() {
    const { user, token, updateUser, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [gender, setGender] = useState('Nam');
    const [birthYear, setBirthYear] = useState(2000);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user && user.onboardingCompleted) {
            navigate('/dashboard', { replace: true });
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            const res = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/auth/onboarding', {
                gender, birthYear
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            updateUser(res.data.user);
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(err.response?.data?.error || 'Có lỗi xảy ra, vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) return null;
    if (!user) return <Navigate to="/login" replace />;
    if (user.onboardingCompleted) return null;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans relative z-[60]">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <div className="h-16 w-16 bg-indigo-100 rounded-full flex items-center justify-center shadow-inner">
                        <Sparkles className="h-8 w-8 text-indigo-600" />
                    </div>
                </div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 tracking-tight">
                    Chào {user.name},
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600 px-4">
                    Để AI có thể tư vấn phối đồ chuẩn xác và cá nhân hóa nhất, hãy cho chúng mình biết thêm một chút về bạn nhé!
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-gray-100">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center font-medium border border-red-100">
                                {error}
                            </div>
                        )}
                        
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <User className="w-4 h-4 text-indigo-500" /> Giới tính của bạn
                            </label>
                            <div className="mt-3 grid grid-cols-3 gap-3">
                                {['Nam', 'Nữ', 'Khác'].map(g => (
                                    <button
                                        key={g}
                                        type="button"
                                        onClick={() => setGender(g)}
                                        className={`py-2.5 px-4 text-sm font-medium rounded-xl border transition-all ${
                                            gender === g 
                                            ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm ring-1 ring-indigo-500' 
                                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300'
                                        }`}
                                    >
                                        {g}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="birthYear" className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-indigo-500" /> Năm sinh
                            </label>
                            <div className="mt-2">
                                <input
                                    id="birthYear"
                                    type="number"
                                    min="1940"
                                    max="2020"
                                    required
                                    value={birthYear}
                                    onChange={(e) => setBirthYear(parseInt(e.target.value))}
                                    className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent sm:text-sm transition-all"
                                />
                            </div>
                            <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"></span>
                                Dùng để tính toán phong thủy, ngũ hành tương sinh.
                            </p>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all hover:shadow-lg"
                            >
                                {loading ? 'Đang lưu...' : 'Hoàn tất & Khám phá'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
