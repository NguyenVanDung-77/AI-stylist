import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { Activity, AlertTriangle, Bot, CalendarCheck, CheckCircle2, Cloud, Database, Image, Loader, Lock, Mail, RefreshCw, Search, Server, Shirt, ShieldCheck, ShoppingBag, Sparkles, TriangleAlert, Unlock, Users, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

const SUPER_ADMIN_EMAIL = 'admin_stylist@gmail.com';

const taxonomyTypes = [
    { value: 'category', label: 'Loại đồ', hint: 'Áo, quần, giày, phụ kiện' },
    { value: 'style', label: 'Phong cách', hint: 'Thường ngày, trang trọng, đường phố' },
    { value: 'occasion', label: 'Dịp mặc', hint: 'Đi học, đi làm, đi chơi' },
    { value: 'color_family', label: 'Nhóm màu', hint: 'Trung tính, sáng màu, pastel' },
    { value: 'season', label: 'Mùa', hint: 'Hè, mưa/lạnh, bốn mùa' },
    { value: 'fit', label: 'Form dáng', hint: 'Vừa vặn, ôm gọn, rộng thoải mái' },
    { value: 'pattern', label: 'Họa tiết', hint: 'Trơn, caro, sọc' }
];

function StatCard({ label, value, icon: Icon, accent = 'text-pink-500' }) {
    return (
        <div className="rounded-2xl border border-white/80 bg-white/80 p-4 shadow-sm backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-black uppercase tracking-wide text-gray-500">{label}</p>
                <Icon className={`h-5 w-5 ${accent}`} />
            </div>
            <p className="text-3xl font-black text-gray-950">{value ?? 0}</p>
        </div>
    );
}

function TopList({ title, items }) {
    return (
        <div className="fashion-panel rounded-2xl p-4">
            <h3 className="mb-3 text-sm font-black uppercase tracking-wide text-gray-500">{title}</h3>
            <div className="space-y-2">
                {items.length === 0 ? (
                    <p className="text-sm font-semibold text-gray-400">-</p>
                ) : items.map(item => (
                    <div key={item.name} className="flex items-center justify-between gap-3 rounded-xl bg-white/70 px-3 py-2">
                        <span className="truncate text-sm font-bold text-gray-700">{item.label || item.name}</span>
                        <span className="rounded-full bg-pink-50 px-2 py-0.5 text-xs font-black text-pink-600">{item.count}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

const serviceStatusMeta = {
    ready: { label: 'Sẵn sàng', badge: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2, iconClass: 'text-emerald-500' },
    configured: { label: 'Đã cấu hình', badge: 'bg-sky-50 text-sky-700', icon: CheckCircle2, iconClass: 'text-sky-500' },
    degraded: { label: 'Suy giảm', badge: 'bg-amber-50 text-amber-700', icon: TriangleAlert, iconClass: 'text-amber-500' },
    unavailable: { label: 'Không sẵn sàng', badge: 'bg-red-50 text-red-700', icon: XCircle, iconClass: 'text-red-500' },
    not_configured: { label: 'Chưa cấu hình', badge: 'bg-gray-100 text-gray-600', icon: AlertTriangle, iconClass: 'text-gray-400' }
};

const serviceIcons = {
    backend: Server,
    mongodb: Database,
    'groq-text': Bot,
    'groq-vision': Image,
    lightx: Sparkles,
    openweather: Cloud,
    smtp: Mail
};

function ServiceCard({ service }) {
    const meta = serviceStatusMeta[service.status] || serviceStatusMeta.unavailable;
    const ServiceIcon = serviceIcons[service.id] || Activity;
    const StatusIcon = meta.icon;

    return (
        <article className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <span className="rounded-2xl bg-gray-950 p-2.5 text-white"><ServiceIcon className="h-4 w-4" /></span>
                    <div className="min-w-0">
                        <h3 className="truncate text-sm font-black text-gray-950">{service.name}</h3>
                        <p className="mt-0.5 text-xs font-semibold text-gray-400">{service.checkMode === 'live' ? 'Kiểm tra trực tiếp' : service.checkMode === 'runtime' ? 'Trạng thái runtime' : 'Kiểm tra cấu hình'}</p>
                    </div>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black ${meta.badge}`}>
                    <StatusIcon className={`h-3.5 w-3.5 ${meta.iconClass}`} />
                    {meta.label}
                </span>
            </div>
            <p className="mt-3 text-sm font-semibold leading-6 text-gray-600">{service.detail}</p>
            {service.model && <p className="mt-2 truncate text-xs font-bold text-gray-400">Model: {service.model}</p>}
        </article>
    );
}

export default function AdminDashboard() {
    const { user, token, loading: authLoading, updateUser } = useAuth();
    const { t } = useI18n();
    const [dashboard, setDashboard] = useState(null);
    const [users, setUsers] = useState([]);
    const [taxonomies, setTaxonomies] = useState([]);
    const [serviceStatus, setServiceStatus] = useState(null);
    const [filters, setFilters] = useState({ search: '', role: '', status: '' });
    const [selectedTaxonomyType, setSelectedTaxonomyType] = useState('category');
    const [taxonomyForm, setTaxonomyForm] = useState({ code: '', labelVi: '', sortOrder: 0 });
    const [loading, setLoading] = useState(true);
    const [usersLoading, setUsersLoading] = useState(true);
    const [servicesLoading, setServicesLoading] = useState(true);
    const [error, setError] = useState('');

    const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    const fetchDashboard = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/admin/dashboard', { headers: authHeaders });
            setDashboard(res.data);
        } catch (err) {
            setError(err.response?.data?.error || t('admin.accessDenied'));
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async (nextFilters = filters) => {
        setUsersLoading(true);
        try {
            const params = Object.fromEntries(Object.entries(nextFilters).filter(([, value]) => value));
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/admin/users', { headers: authHeaders, params });
            setUsers(res.data.users || []);
        } catch (err) {
            setError(err.response?.data?.error || t('admin.accessDenied'));
        } finally {
            setUsersLoading(false);
        }
    };

    const fetchTaxonomies = async () => {
        try {
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/admin/taxonomies', { headers: authHeaders });
            setTaxonomies(res.data.taxonomies || []);
        } catch (err) {
            setError(err.response?.data?.error || t('admin.accessDenied'));
        }
    };

    const fetchServiceStatus = async (refresh = false) => {
        setServicesLoading(true);
        try {
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/admin/service-status', {
                headers: authHeaders,
                params: refresh ? { refresh: 'true' } : undefined
            });
            setServiceStatus(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tải trạng thái dịch vụ');
        } finally {
            setServicesLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role === 'admin' && token) {
            fetchDashboard();
            fetchUsers();
            fetchTaxonomies();
            fetchServiceStatus();
        }
    }, [user, token]);

    const handleFilterChange = (e) => {
        const next = { ...filters, [e.target.name]: e.target.value };
        setFilters(next);
        fetchUsers(next);
    };

    const patchUser = async (id, path, payload) => {
        setError('');
        try {
            const res = await axios.put(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/admin/users/${id}/${path}`, payload, { headers: authHeaders });
            setUsers(prev => prev.map(item => item._id === id ? res.data.user : item));
            if (user?._id === id) updateUser(res.data.user);
            fetchDashboard();
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể cập nhật user');
        }
    };

    const resetUserPassword = async (item) => {
        const nextPassword = window.prompt(`Nhập mật khẩu mới cho ${item.email}`, '123456');
        if (!nextPassword) return;
        if (nextPassword.length < 6) {
            setError('Mật khẩu mới phải có ít nhất 6 ký tự');
            return;
        }

        setError('');
        try {
            await axios.put(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/admin/users/${item._id}/password`, {
                newPassword: nextPassword
            }, { headers: authHeaders });
            alert('Đã đổi mật khẩu user');
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể đổi mật khẩu user');
        }
    };

    const createTaxonomy = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/admin/taxonomies', {
                type: selectedTaxonomyType,
                code: taxonomyForm.code,
                label: { vi: taxonomyForm.labelVi },
                sortOrder: taxonomyForm.sortOrder
            }, { headers: authHeaders });
            setTaxonomyForm({ code: '', labelVi: '', sortOrder: 0 });
            fetchTaxonomies();
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể tạo danh mục');
        }
    };

    const toggleTaxonomy = async (taxonomy) => {
        setError('');
        try {
            const res = await axios.put(`https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/admin/taxonomies/${taxonomy._id}`, {
                isActive: !taxonomy.isActive
            }, { headers: authHeaders });
            setTaxonomies(prev => prev.map(item => item._id === taxonomy._id ? res.data.taxonomy : item));
        } catch (err) {
            setError(err.response?.data?.error || 'Không thể cập nhật danh mục');
        }
    };

    if (authLoading) {
        return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    }
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;

    const summary = dashboard?.summary || {};
    const selectedTypeMeta = taxonomyTypes.find(item => item.value === selectedTaxonomyType) || taxonomyTypes[0];
    const filteredTaxonomies = taxonomies
        .filter(item => item.type === selectedTaxonomyType)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    const taxonomyCounts = taxonomies.reduce((acc, item) => {
        acc[item.type] = (acc[item.type] || 0) + 1;
        return acc;
    }, {});
    const activeSelectedCount = filteredTaxonomies.filter(item => item.isActive).length;

    return (
        <div className="mx-auto max-w-[1180px] px-4 py-5">
            <header className="mb-4 rounded-2xl border border-white/80 bg-white/78 p-4 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-black text-indigo-600">
                            <ShieldCheck className="h-4 w-4" />
                            Admin
                        </div>
                        <h1 className="text-2xl font-black tracking-tight text-gray-950 md:text-3xl">{t('admin.title')}</h1>
                        <p className="mt-1 text-sm font-semibold text-gray-600">{t('admin.subtitle')}</p>
                    </div>
                    <button onClick={() => { fetchDashboard(); fetchUsers(); fetchTaxonomies(); fetchServiceStatus(); }} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-black text-gray-700 shadow-sm hover:bg-pink-50">
                        <RefreshCw className={`h-4 w-4 ${loading || usersLoading || servicesLoading ? 'animate-spin' : ''}`} />
                        {t('common.refresh')}
                    </button>
                </div>
            </header>

            {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 font-bold text-red-600">{error}</div>}

            <section className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
                <StatCard label={t('admin.totalUsers')} value={summary.totalUsers} icon={Users} />
                <StatCard label={t('admin.activeUsers')} value={summary.activeUsers} icon={Unlock} accent="text-emerald-500" />
                <StatCard label={t('admin.lockedUsers')} value={summary.lockedUsers} icon={Lock} accent="text-red-500" />
                <StatCard label={t('admin.adminUsers')} value={summary.adminUsers} icon={ShieldCheck} accent="text-indigo-500" />
                <StatCard label="Món đã upload" value={summary.wardrobeItems} icon={Shirt} accent="text-cyan-500" />
                <StatCard label="AI phân tích" value={summary.aiAnalyzedItems} icon={Bot} accent="text-violet-500" />
                <StatCard label="Outfit đã tạo" value={summary.outfits} icon={Sparkles} accent="text-amber-500" />
                <StatCard label="Lịch mặc" value={summary.wearLogs} icon={CalendarCheck} accent="text-emerald-500" />
                <StatCard label="Cần mua" value={summary.openWishlist} icon={ShoppingBag} accent="text-pink-500" />
                <StatCard label="Lỗi AI thật" value={summary.providerErrors} icon={AlertTriangle} accent="text-red-500" />
            </section>

            <section className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <TopList title={t('admin.topCategories')} items={dashboard?.topCategories || []} />
                <TopList title={t('admin.topStyles')} items={dashboard?.topStyles || []} />
                <TopList title={t('admin.topOccasions')} items={dashboard?.topOccasions || []} />
                <TopList title="Provider thử đồ" items={dashboard?.topTryOnProviders || []} />
            </section>

            <section className="fashion-panel mb-4 rounded-2xl p-4">
                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-3 py-1 text-xs font-black text-cyan-700">
                            <Activity className="h-4 w-4" />
                            Vận hành hệ thống
                        </div>
                        <h2 className="mt-2 text-xl font-black text-gray-950">Tình trạng dịch vụ</h2>
                        <p className="mt-1 text-sm font-semibold text-gray-500">Kiểm tra an toàn cấu hình và khả năng phản hồi; không hiển thị khóa bí mật.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {serviceStatus?.checkedAt && <p className="text-right text-xs font-semibold text-gray-400">Kiểm tra: {new Date(serviceStatus.checkedAt).toLocaleString('vi-VN')}</p>}
                        <button onClick={() => fetchServiceStatus(true)} disabled={servicesLoading} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gray-950 px-4 py-2.5 text-sm font-black text-white shadow-sm hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60">
                            <RefreshCw className={`h-4 w-4 ${servicesLoading ? 'animate-spin' : ''}`} />
                            Kiểm tra lại
                        </button>
                    </div>
                </div>

                {servicesLoading && !serviceStatus ? (
                    <div className="flex justify-center py-10"><Loader className="h-8 w-8 animate-spin text-pink-500" /></div>
                ) : (
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {(serviceStatus?.services || []).map(service => <ServiceCard key={service.id} service={service} />)}
                    </div>
                )}
            </section>

            <section className="fashion-panel rounded-2xl p-4">
                <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <h2 className="text-xl font-black text-gray-950">{t('admin.users')}</h2>
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-[260px_150px_170px]">
                        <label className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <input name="search" value={filters.search} onChange={handleFilterChange} placeholder={t('admin.search')} className="fashion-input w-full rounded-2xl py-2.5 pl-9 pr-3 text-sm font-semibold" />
                        </label>
                        <select name="role" value={filters.role} onChange={handleFilterChange} className="fashion-input rounded-2xl px-3 py-2.5 text-sm font-semibold">
                            <option value="">{t('admin.allRoles')}</option>
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                        </select>
                        <select name="status" value={filters.status} onChange={handleFilterChange} className="fashion-input rounded-2xl px-3 py-2.5 text-sm font-semibold">
                            <option value="">{t('admin.allStatus')}</option>
                            <option value="active">active</option>
                            <option value="locked">locked</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/70">
                    <div className="hidden grid-cols-[1.2fr_0.8fr_0.7fr_0.8fr_1.2fr] gap-3 border-b border-gray-100 px-4 py-3 text-xs font-black uppercase tracking-wide text-gray-500 lg:grid">
                        <span>User</span>
                        <span>{t('admin.role')}</span>
                        <span>{t('admin.status')}</span>
                        <span>{t('admin.createdAt')}</span>
                        <span>Thao tác</span>
                    </div>

                    {usersLoading ? (
                        <div className="flex justify-center py-10"><Loader className="h-8 w-8 animate-spin text-pink-500" /></div>
                    ) : users.length === 0 ? (
                        <div className="py-10 text-center font-semibold text-gray-500">{t('admin.noUsers')}</div>
                    ) : users.map(item => {
                        const isSuperAdmin = item.email === SUPER_ADMIN_EMAIL;
                        return (
                            <div key={item._id} className="grid grid-cols-1 gap-3 border-b border-gray-100 px-4 py-3 last:border-b-0 lg:grid-cols-[1.2fr_0.8fr_0.7fr_0.8fr_1.2fr] lg:items-center">
                                <div className="min-w-0">
                                    <p className="truncate font-black text-gray-950">{item.name}</p>
                                    <p className="truncate text-sm font-semibold text-gray-500">{item.email}</p>
                                </div>
                                <span className={`w-fit rounded-full px-3 py-1 text-xs font-black ${item.role === 'admin' ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-100 text-gray-700'}`}>{isSuperAdmin ? 'super admin' : item.role}</span>
                                <span className={`w-fit rounded-full px-3 py-1 text-xs font-black ${item.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{item.status}</span>
                                <span className="text-sm font-semibold text-gray-500">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}</span>
                                <div className="flex flex-wrap gap-2">
                                    {isSuperAdmin ? (
                                        <>
                                            <span className="rounded-xl bg-gray-100 px-3 py-2 text-xs font-black text-gray-500">Cố định</span>
                                            <button onClick={() => resetUserPassword(item)} className="rounded-xl bg-pink-50 px-3 py-2 text-xs font-black text-pink-700 hover:bg-pink-100">
                                                Đổi mật khẩu
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button onClick={() => patchUser(item._id, 'status', { status: item.status === 'active' ? 'locked' : 'active' })} className={`rounded-xl px-3 py-2 text-xs font-black ${item.status === 'active' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}>
                                                {item.status === 'active' ? t('admin.lock') : t('admin.unlock')}
                                            </button>
                                            <button onClick={() => patchUser(item._id, 'role', { role: item.role === 'admin' ? 'user' : 'admin' })} className="rounded-xl bg-indigo-50 px-3 py-2 text-xs font-black text-indigo-700 hover:bg-indigo-100">
                                                {item.role === 'admin' ? t('admin.makeUser') : t('admin.makeAdmin')}
                                            </button>
                                            <button onClick={() => resetUserPassword(item)} className="rounded-xl bg-pink-50 px-3 py-2 text-xs font-black text-pink-700 hover:bg-pink-100">
                                                Đổi mật khẩu
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="fashion-panel mt-4 rounded-2xl p-4">
                <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h2 className="text-xl font-black text-gray-950">Quản lý danh mục</h2>
                        <p className="mt-1 text-sm font-semibold text-gray-500">Chọn đúng nhóm trước khi tạo hoặc bật/tắt taxonomy dùng cho metadata, filter và rule gợi ý.</p>
                    </div>
                    <div className="rounded-2xl bg-gray-950 px-4 py-3 text-white">
                        <p className="text-xs font-black uppercase text-white/55">Đang xem</p>
                        <p className="text-lg font-black">{activeSelectedCount}/{filteredTaxonomies.length} active</p>
                    </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
                    <aside className="rounded-2xl border border-white/80 bg-white/70 p-2 shadow-sm">
                        {taxonomyTypes.map(type => {
                            const isSelected = selectedTaxonomyType === type.value;
                            return (
                                <button
                                    key={type.value}
                                    type="button"
                                    onClick={() => setSelectedTaxonomyType(type.value)}
                                    className={`mb-1 flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left transition-colors last:mb-0 ${isSelected ? 'bg-gray-950 text-white shadow-lg' : 'text-gray-700 hover:bg-pink-50'}`}
                                >
                                    <span className="min-w-0">
                                        <span className="block text-sm font-black">{type.label}</span>
                                        <span className={`block truncate text-xs font-semibold ${isSelected ? 'text-white/60' : 'text-gray-500'}`}>{type.hint}</span>
                                    </span>
                                    <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-black ${isSelected ? 'bg-white text-gray-950' : 'bg-white text-pink-600'}`}>
                                        {taxonomyCounts[type.value] || 0}
                                    </span>
                                </button>
                            );
                        })}
                    </aside>

                    <div className="min-w-0 rounded-2xl border border-white/80 bg-white/72 p-3 shadow-sm">
                        <div className="mb-3 flex flex-col gap-1 border-b border-gray-100 pb-3">
                            <p className="text-xs font-black uppercase tracking-wide text-pink-500">{selectedTaxonomyType}</p>
                            <h3 className="text-2xl font-black text-gray-950">{selectedTypeMeta.label}</h3>
                            <p className="text-sm font-semibold text-gray-500">{selectedTypeMeta.hint}</p>
                        </div>

                        <form onSubmit={createTaxonomy} className="mb-3 grid grid-cols-1 gap-2 lg:grid-cols-[180px_1fr_110px_auto]">
                            <input value={taxonomyForm.code} onChange={(e) => setTaxonomyForm(prev => ({ ...prev, code: e.target.value }))} required placeholder="Mã ổn định, ví dụ tops" className="fashion-input rounded-2xl px-3 py-2.5 text-sm font-semibold" />
                            <input value={taxonomyForm.labelVi} onChange={(e) => setTaxonomyForm(prev => ({ ...prev, labelVi: e.target.value }))} required placeholder="Tên tiếng Việt hiển thị" className="fashion-input rounded-2xl px-3 py-2.5 text-sm font-semibold" />
                            <input value={taxonomyForm.sortOrder} onChange={(e) => setTaxonomyForm(prev => ({ ...prev, sortOrder: e.target.value }))} type="number" className="fashion-input rounded-2xl px-3 py-2.5 text-sm font-semibold" />
                            <button type="submit" className="fashion-button rounded-2xl px-5 py-2.5 text-sm font-black">Tạo</button>
                        </form>

                        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
                            <div className="hidden grid-cols-[1.2fr_1fr_90px_120px] gap-3 border-b border-gray-100 px-4 py-3 text-xs font-black uppercase tracking-wide text-gray-500 md:grid">
                                <span>Tên hiển thị</span>
                                <span>Mã dữ liệu</span>
                                <span>Thứ tự</span>
                                <span>Trạng thái</span>
                            </div>
                            {filteredTaxonomies.length === 0 ? (
                                <div className="py-10 text-center text-sm font-bold text-gray-500">Chưa có danh mục trong nhóm này.</div>
                            ) : filteredTaxonomies.map(item => (
                                <div key={item._id} className="grid grid-cols-1 gap-2 border-b border-gray-100 px-4 py-3 last:border-b-0 md:grid-cols-[1.2fr_1fr_90px_120px] md:items-center">
                                    <div className="min-w-0">
                                        <p className="truncate font-black text-gray-950">{item.label?.vi || item.code}</p>
                                        <p className="text-xs font-semibold text-gray-400 md:hidden">{item.code}</p>
                                    </div>
                                    <span className="truncate rounded-xl bg-gray-50 px-3 py-2 text-sm font-bold text-gray-600">{item.code}</span>
                                    <span className="text-sm font-black text-gray-500">{item.sortOrder ?? 0}</span>
                                    <button onClick={() => toggleTaxonomy(item)} className={`w-fit rounded-full px-3 py-1.5 text-xs font-black ${item.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                                        {item.isActive ? 'Đang dùng' : 'Đã tắt'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
