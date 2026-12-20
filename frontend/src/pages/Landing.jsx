import React from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowDown,
    ArrowRight,
    Camera,
    CheckCircle2,
    CloudSun,
    Heart,
    Palette,
    Search,
    Shirt,
    Sparkles,
    Wand2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
    {
        icon: Camera,
        title: 'Thêm đồ bằng AI',
        body: 'Tải tối đa 3 ảnh mỗi lượt, để AI phân tích metadata rồi bạn duyệt lại trước khi lưu.'
    },
    {
        icon: Search,
        title: 'Quản lý tủ đồ',
        body: 'Lọc theo loại đồ, phong cách, dịp mặc, màu sắc và đánh dấu món yêu thích.'
    },
    {
        icon: CloudSun,
        title: 'Gợi ý theo ngữ cảnh',
        body: 'Outfit được chấm điểm theo dịp mặc, thời tiết hiện tại và độ phù hợp của từng món.'
    },
    {
        icon: Palette,
        title: 'Phối màu & dọn tủ',
        body: 'Chấm độ hài hòa màu sắc, phát hiện khoảng trống và nhóm món dễ bị trùng.'
    }
];

const workflow = [
    ['01', 'Đưa ảnh vào', 'Chọn từ thư viện hoặc chụp ảnh, mỗi lượt tối đa 3 món để UI vẫn dễ kiểm tra.'],
    ['02', 'Duyệt metadata', 'AI điền nháp loại đồ, phong cách, dịp mặc, chất liệu, màu và form.'],
    ['03', 'Tạo outfit', 'Hệ thống chọn món hợp ngữ cảnh rồi Groq viết phần giải thích ngắn, có dấu, dễ hiểu.']
];

export default function Landing() {
    const { user } = useAuth();

    const scrollToFeatures = () => {
        document.getElementById('features')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className="min-h-screen overflow-hidden">
            <section className="relative px-6 pb-20 pt-12 lg:px-8">
                <div className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.02fr_0.88fr]">
                    <div>
                        <div className="fashion-chip inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-black text-gray-700">
                            <Sparkles className="h-4 w-4 text-pink-500" />
                            Tủ đồ cá nhân, phối đồ thông minh hơn
                        </div>

                        <h1 className="mt-7 max-w-4xl text-5xl font-black tracking-tight text-gray-950 sm:text-6xl xl:text-7xl">
                            Tạo outfit đẹp từ chính tủ đồ của bạn.
                        </h1>
                        <p className="mt-6 max-w-2xl text-lg font-semibold leading-8 text-gray-600">
                            Upload từng món đồ, chỉnh metadata, phát hiện khoảng trống trong tủ và nhận gợi ý outfit bằng luồng stylist nhẹ, nhanh, dễ dùng.
                        </p>

                        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                            <Link
                                to={user ? '/dashboard' : '/login'}
                                className="fashion-button inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-black transition-transform hover:-translate-y-0.5"
                            >
                                {user ? 'Mở bảng điều khiển' : 'Bắt đầu phối đồ'} <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                to={user ? '/wardrobe' : '/login'}
                                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/70 bg-white/75 px-8 py-4 text-sm font-black text-gray-800 shadow-sm backdrop-blur hover:bg-white"
                            >
                                Xem tủ đồ
                            </Link>
                            <button
                                type="button"
                                onClick={scrollToFeatures}
                                className="inline-flex items-center justify-center gap-2 rounded-full border border-pink-100 bg-white/55 px-7 py-4 text-sm font-black text-gray-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"
                            >
                                Khám phá chức năng <ArrowDown className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="fashion-panel rounded-[2rem] p-5 shadow-2xl">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="rounded-[1.4rem] bg-gray-950 p-6 text-white">
                                    <Shirt className="h-8 w-8 text-pink-300" />
                                    <p className="mt-16 text-sm font-semibold text-white/65">Điểm tủ đồ</p>
                                    <p className="text-5xl font-black">82</p>
                                </div>
                                <div className="rounded-[1.4rem] bg-white p-6 shadow-sm">
                                    <Palette className="h-8 w-8 text-cyan-500" />
                                    <p className="mt-16 text-sm font-semibold text-gray-500">Bảng màu chính</p>
                                    <div className="mt-3 flex gap-2">
                                        {['#111827', '#f472b6', '#22d3ee', '#facc15'].map(color => (
                                            <span
                                                key={color}
                                                className="h-10 w-10 rounded-full border-2 border-white shadow"
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div className="col-span-2 rounded-[1.4rem] bg-gradient-to-r from-pink-500 via-violet-500 to-cyan-400 p-7 text-white shadow-lg">
                                    <Wand2 className="h-8 w-8" />
                                    <p className="mt-10 text-sm font-semibold text-white/75">Outfit hôm nay</p>
                                    <p className="mt-1 text-2xl font-black">Tối giản gọn gàng với một điểm nhấn sáng</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </section>

            <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-6 pb-16 lg:px-8">
                <div className="rounded-[2rem] border border-white/80 bg-white/78 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl md:p-7">
                    <div className="flex flex-col gap-5 border-b border-gray-100 pb-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <p className="text-sm font-black uppercase tracking-wide text-pink-500">Chức năng chính</p>
                            <h2 className="mt-2 text-3xl font-black tracking-tight text-gray-950 md:text-4xl">
                                Tập trung vào 4 việc cần nhất của một stylist cá nhân.
                            </h2>
                        </div>
                        <p className="max-w-xl text-sm font-semibold leading-7 text-gray-600">
                            Không phô trương quá nhiều số liệu. Trang chỉ giới thiệu luồng chính: thêm đồ, quản lý, gợi ý outfit và cải thiện tủ đồ.
                        </p>
                    </div>

                    <div className="mt-6 grid gap-3 lg:grid-cols-4">
                        {features.map(({ icon: Icon, title, body }, index) => (
                            <article
                                key={title}
                                className="group rounded-[1.2rem] border border-gray-100 bg-white/82 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-pink-50 text-pink-500 ring-1 ring-pink-100">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <span className="rounded-full bg-gray-50 px-2.5 py-1 text-xs font-black text-gray-400">0{index + 1}</span>
                                </div>
                                <h3 className="mt-5 text-lg font-black leading-tight text-gray-950">{title}</h3>
                                <p className="mt-2 text-sm font-semibold leading-6 text-gray-600">{body}</p>
                            </article>
                        ))}
                    </div>

                    <div className="mt-6 grid overflow-hidden rounded-[1.4rem] bg-gray-950 text-white shadow-xl lg:grid-cols-[0.8fr_1.2fr]">
                        <div className="flex items-center gap-4 border-b border-white/10 p-5 lg:border-b-0 lg:border-r">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-pink-500">
                                <Heart className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-base font-black">Luồng sử dụng gọn</p>
                                <p className="mt-1 text-sm font-semibold text-white/58">Từ ảnh quần áo đến outfit có lý do rõ ràng.</p>
                            </div>
                        </div>

                        <div className="grid divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
                            {workflow.map(([number, title, body]) => (
                                <div key={number} className="p-5">
                                    <div className="mb-3 flex items-center gap-2">
                                        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-black text-pink-200">{number}</span>
                                        <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                                    </div>
                                    <h3 className="text-base font-black text-white">{title}</h3>
                                    <p className="mt-2 text-xs font-semibold leading-5 text-white/58">{body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
