import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { Calendar, KeyRound, Ruler, Save, Shield, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { colorFamilies, fits, occasions, styles } from '../i18n/options';
import { useI18n } from '../i18n/I18nContext';

const tabs = [
    { id: 'personal', label: 'Cá nhân', icon: User },
    { id: 'style', label: 'Phong cách', icon: Sparkles },
    { id: 'body', label: 'Vóc dáng', icon: Ruler },
    { id: 'security', label: 'Bảo mật', icon: KeyRound }
];

export default function Profile() {
    const { user, token, updateUser, loading: authLoading } = useAuth();
    const { option } = useI18n();
    const [activeTab, setActiveTab] = useState('personal');
    const [formData, setFormData] = useState({
        name: user?.name || '',
        gender: user?.gender || 'Nam',
        birthYear: user?.birthYear || 2000,
        birthDate: user?.birthDate || ''
    });
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '' });
    const [styleProfile, setStyleProfile] = useState({
        preferredStyles: [],
        preferredColors: [],
        preferredFits: [],
        boldnessLevel: 'medium',
        commonOccasions: [],
        notes: ''
    });
    const [bodyProfile, setBodyProfile] = useState({
        heightCm: '',
        weightKg: '',
        bodyShape: '',
        fitPreference: 'regular',
        comfortNotes: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (!user || !token) return;
        setFormData({
            name: user.name || '',
            gender: user.gender || 'Nam',
            birthYear: user.birthYear || 2000,
            birthDate: user.birthDate || ''
        });
        axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/profile', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setStyleProfile(prev => ({ ...prev, ...(res.data.styleProfile || {}) }));
            setBodyProfile(prev => ({ ...prev, ...(res.data.bodyProfile || {}) }));
        }).catch(loadError => {
            console.error('Extended profile load error:', loadError);
        });
    }, [user, token]);

    const selectedStyleText = useMemo(() => {
        const picked = styleProfile.preferredStyles?.slice(0, 2).map(value => option('style', value)) || [];
        return picked.length ? picked.join(', ') : 'Chưa chọn';
    }, [styleProfile.preferredStyles, option]);

    if (authLoading) return null;
    if (!user) return <Navigate to="/login" replace />;
    if (!user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    const resetNotice = () => {
        setTimeout(() => {
            setSuccess('');
            setError('');
        }, 3000);
    };

    const savePersonal = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const res = await axios.put('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/auth/profile', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            updateUser(res.data.user);
            setSuccess('Cập nhật hồ sơ thành công.');
        } catch (err) {
            setError(err.response?.data?.error || 'Có lỗi xảy ra, vui lòng thử lại.');
        } finally {
            setLoading(false);
            resetNotice();
        }
    };

    const savePassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const res = await axios.put('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/auth/change-password', passwordData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess(res.data.message || 'Đổi mật khẩu thành công.');
            setPasswordData({ currentPassword: '', newPassword: '' });
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể đổi mật khẩu.');
        } finally {
            setLoading(false);
            resetNotice();
        }
    };

    const saveStyleProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const res = await axios.put('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/profile/style', styleProfile, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStyleProfile(prev => ({ ...prev, ...res.data.styleProfile }));
            setSuccess(res.data.message || 'Đã lưu hồ sơ phong cách.');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể lưu hồ sơ phong cách.');
        } finally {
            setLoading(false);
            resetNotice();
        }
    };

    const saveBodyProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const res = await axios.put('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/profile/body', bodyProfile, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBodyProfile(prev => ({ ...prev, ...res.data.bodyProfile }));
            setSuccess(res.data.message || 'Đã lưu hồ sơ vóc dáng.');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể lưu hồ sơ vóc dáng.');
        } finally {
            setLoading(false);
            resetNotice();
        }
    };

    const toggleStyleValue = (field, value) => {
        setStyleProfile(prev => {
            const current = Array.isArray(prev[field]) ? prev[field] : [];
            return {
                ...prev,
                [field]: current.includes(value)
                    ? current.filter(item => item !== value)
                    : [...current, value]
            };
        });
    };

    return (
        <div className="mx-auto max-w-5xl px-4 py-4">
            {(error || success) && (
                <div className={`mb-4 flex items-center gap-2 rounded-2xl p-4 text-sm font-bold ${error ? 'border border-red-200 bg-red-50 text-red-600' : 'border border-green-200 bg-green-50 text-green-700'}`}>
                    <Shield className="h-5 w-5" /> {error || success}
                </div>
            )}

            <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
                <aside className="rounded-[1.4rem] border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                    <div className="flex flex-col items-center text-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-[1.4rem] bg-gray-950 text-3xl font-black uppercase text-pink-200 shadow-xl">
                            {user.name?.charAt(0) || 'U'}
                        </div>
                        <h1 className="mt-3 max-w-full truncate text-2xl font-black text-gray-950">{user.name}</h1>
                        <p className="mt-1 max-w-full truncate text-sm font-semibold text-gray-500">{user.email}</p>
                        <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <Sparkles className="h-4 w-4" /> Hồ sơ stylist
                        </span>
                    </div>

                    <div className="mt-5 space-y-2.5 border-t border-gray-100 pt-4">
                        <QuickLine label="Giới tính" value={user.gender || 'Chưa cập nhật'} icon={User} />
                        <QuickLine label="Năm sinh" value={user.birthYear || 'Chưa cập nhật'} icon={Calendar} />
                        <QuickLine label="Ngày sinh" value={user.birthDate || 'Chưa cập nhật'} icon={Calendar} />
                        <QuickLine label="Gu mặc" value={selectedStyleText} icon={Sparkles} />
                    </div>
                </aside>

                <section className="rounded-[1.4rem] border border-white/80 bg-white/82 p-4 shadow-sm backdrop-blur">
                    <div className="mb-4 border-b border-gray-100 pb-4">
                        <div>
                            <p className="text-sm font-black uppercase tracking-wide text-pink-500">Tài khoản</p>
                            <h2 className="mt-1 text-2xl font-black leading-tight text-gray-950">
                                {tabs.find(tab => tab.id === activeTab)?.label}
                            </h2>
                        </div>

                        <div className="mx-auto mt-3 grid max-w-[600px] grid-cols-4 gap-1.5 rounded-2xl bg-gray-50 p-1">
                            {tabs.map(({ id, label, icon: Icon }) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setActiveTab(id)}
                                    className={`flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition ${
                                        activeTab === id ? 'bg-gray-950 text-white shadow' : 'text-gray-500 hover:bg-white hover:text-gray-950'
                                    }`}
                                >
                                    <Icon className="h-3.5 w-3.5 shrink-0" />
                                    <span className="truncate">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                {activeTab === 'personal' && (
                    <form onSubmit={savePersonal} className="grid gap-3 md:grid-cols-2">
                        <TextInput label="Tên hiển thị" name="name" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} />
                        <TextInput label="Email" value={user.email} disabled />
                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Giới tính</p>
                            <div className="grid grid-cols-3 gap-2">
                                {['Nam', 'Nữ', 'Khác'].map(gender => (
                                    <button
                                        key={gender}
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, gender }))}
                                        className={`rounded-2xl px-4 py-2.5 text-sm font-black transition ${
                                            formData.gender === gender ? 'bg-gray-950 text-white shadow' : 'bg-white text-gray-600 shadow-sm hover:bg-pink-50'
                                        }`}
                                    >
                                        {gender}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <TextInput label="Năm sinh" type="number" value={formData.birthYear} onChange={(e) => setFormData(prev => ({ ...prev, birthYear: parseInt(e.target.value, 10) }))} />
                        <TextInput
                            label="Ngày sinh đầy đủ"
                            type="date"
                            required={false}
                            value={formData.birthDate}
                            onChange={(e) => {
                                const birthDate = e.target.value;
                                setFormData(prev => ({
                                    ...prev,
                                    birthDate,
                                    birthYear: birthDate ? Number(birthDate.slice(0, 4)) : prev.birthYear
                                }));
                            }}
                        />
                        <SubmitButton loading={loading} label="Lưu thông tin cá nhân" />
                    </form>
                )}

                {activeTab === 'style' && (
                    <form onSubmit={saveStyleProfile} className="space-y-4">
                        <CompactGroup label="Style yêu thích" values={styles} selected={styleProfile.preferredStyles} onToggle={(value) => toggleStyleValue('preferredStyles', value)} renderLabel={(value) => option('style', value)} />
                        <CompactGroup label="Màu yêu thích" values={colorFamilies} selected={styleProfile.preferredColors} onToggle={(value) => toggleStyleValue('preferredColors', value)} renderLabel={(value) => option('colorFamily', value)} />
                        <CompactGroup label="Dịp thường mặc" values={occasions} selected={styleProfile.commonOccasions} onToggle={(value) => toggleStyleValue('commonOccasions', value)} renderLabel={(value) => option('occasion', value)} />
                        <div className="grid gap-3 lg:grid-cols-[240px_1fr]">
                            <label className="block">
                                <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">Mức nổi bật</span>
                                <select value={styleProfile.boldnessLevel} onChange={(e) => setStyleProfile(prev => ({ ...prev, boldnessLevel: e.target.value }))} className="fashion-input w-full rounded-2xl px-4 py-3 font-semibold">
                                    <option value="low">Nhẹ nhàng</option>
                                    <option value="medium">Vừa phải</option>
                                    <option value="high">Nổi bật</option>
                                </select>
                            </label>
                            <Textarea label="Ghi chú phong cách" value={styleProfile.notes || ''} onChange={(e) => setStyleProfile(prev => ({ ...prev, notes: e.target.value }))} placeholder="Ví dụ: thích outfit tối giản, dễ mặc đi học..." />
                        </div>
                        <SubmitButton loading={loading} label="Lưu hồ sơ phong cách" />
                    </form>
                )}

                {activeTab === 'body' && (
                    <form onSubmit={saveBodyProfile} className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <TextInput label="Chiều cao (cm)" type="number" required={false} value={bodyProfile.heightCm || ''} onChange={(e) => setBodyProfile(prev => ({ ...prev, heightCm: e.target.value }))} />
                            <TextInput label="Cân nặng (kg)" type="number" required={false} value={bodyProfile.weightKg || ''} onChange={(e) => setBodyProfile(prev => ({ ...prev, weightKg: e.target.value }))} />
                            <TextInput label="Dáng người" required={false} value={bodyProfile.bodyShape || ''} onChange={(e) => setBodyProfile(prev => ({ ...prev, bodyShape: e.target.value }))} />
                            <label className="block">
                                <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">Form yêu thích</span>
                                <select value={bodyProfile.fitPreference || 'regular'} onChange={(e) => setBodyProfile(prev => ({ ...prev, fitPreference: e.target.value }))} className="fashion-input w-full rounded-2xl px-4 py-3 font-semibold">
                                    <option value="slim">Ôm gọn</option>
                                    <option value="regular">Vừa vặn</option>
                                    <option value="relaxed">Rộng thoải mái</option>
                                    <option value="oversized">Oversized</option>
                                </select>
                            </label>
                        </div>
                        <CompactGroup label="Fit trong tủ đồ bạn thích" values={fits} selected={styleProfile.preferredFits} onToggle={(value) => toggleStyleValue('preferredFits', value)} />
                        <Textarea label="Ghi chú thoải mái" value={bodyProfile.comfortNotes || ''} onChange={(e) => setBodyProfile(prev => ({ ...prev, comfortNotes: e.target.value }))} placeholder="Ví dụ: không thích áo quá bó, ưu tiên quần thoải mái..." />
                        <SubmitButton loading={loading} label="Lưu hồ sơ vóc dáng" />
                    </form>
                )}

                {activeTab === 'security' && (
                    <form onSubmit={savePassword} className="max-w-xl space-y-3">
                        <p className="rounded-2xl bg-pink-50 p-4 text-sm font-semibold text-gray-600">Mật khẩu mới cần có ít nhất 6 ký tự.</p>
                        <TextInput label="Mật khẩu hiện tại" name="currentPassword" type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))} />
                        <TextInput label="Mật khẩu mới" name="newPassword" type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))} />
                        <SubmitButton loading={loading} label="Đổi mật khẩu" icon={KeyRound} />
                    </form>
                )}
                </section>
            </div>
        </div>
    );
}

function QuickLine({ label, value, icon: Icon }) {
    return (
        <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-pink-500 shadow-sm">
                <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 text-left">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-400">{label}</p>
                <p className="truncate text-sm font-black text-gray-950">{value}</p>
            </div>
        </div>
    );
}

function TextInput({ label, ...props }) {
    return (
        <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">{label}</span>
            <input
                {...props}
                required={props.required !== undefined ? props.required : !props.disabled}
                className="fashion-input w-full rounded-2xl px-4 py-2.5 font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-pink-300 disabled:cursor-not-allowed disabled:text-gray-400"
            />
        </label>
    );
}

function Textarea({ label, ...props }) {
    return (
        <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">{label}</span>
            <textarea {...props} rows="2" className="fashion-input w-full rounded-2xl px-4 py-2.5 font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-pink-300" />
        </label>
    );
}

function CompactGroup({ label, values, selected = [], onToggle, renderLabel = (value) => value }) {
    return (
        <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">{label}</p>
            <div className="flex flex-wrap gap-2">
                {values.map(value => {
                    const active = selected.includes(value);
                    return (
                        <button
                            key={value}
                            type="button"
                            onClick={() => onToggle(value)}
                            className={`rounded-full px-3 py-1.5 text-sm font-black transition ${
                                active ? 'bg-gray-950 text-white shadow' : 'bg-white text-gray-600 shadow-sm hover:bg-pink-50'
                            }`}
                        >
                            {renderLabel(value)}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function SubmitButton({ loading, label, icon: Icon = Save }) {
    return (
        <div className="flex justify-center md:col-span-2">
            <button type="submit" disabled={loading} className="fashion-button inline-flex min-w-[240px] items-center justify-center gap-2 rounded-2xl px-5 py-2.5 font-black disabled:opacity-60">
                <Icon className="h-5 w-5" /> {loading ? 'Đang lưu...' : label}
            </button>
        </div>
    );
}
