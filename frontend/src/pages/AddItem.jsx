import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ArrowLeft, Camera, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import UploadBox from '../components/UploadBox';

export default function AddItem() {
    const { user, loading } = useAuth();

    if (loading) return <div className="flex min-h-screen items-center justify-center"><Loader className="h-10 w-10 animate-spin text-pink-500" /></div>;
    if (!user) return <Navigate to="/login" replace />;
    if (user && !user.onboardingCompleted) return <Navigate to="/onboarding" replace />;

    return (
        <div className="mx-auto max-w-[1180px] px-4 py-5">
            <header className="mb-4 rounded-3xl border border-white/80 bg-white/78 p-5 shadow-sm backdrop-blur">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                            <Camera className="h-4 w-4" />
                            AI wardrobe scan
                        </div>
                        <h1 className="text-3xl font-black tracking-tight text-gray-950">Thêm đồ vào tủ</h1>
                        <p className="mt-1 max-w-2xl text-sm font-semibold text-gray-600">Chọn tối đa 3 ảnh, để AI điền nháp metadata, sau đó bạn chỉnh lại và lưu từng món.</p>
                    </div>
                    <Link to="/dashboard" className="inline-flex w-fit items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-black text-gray-700 shadow-sm hover:bg-pink-50">
                        <ArrowLeft className="h-4 w-4" />
                        Về tổng quan
                    </Link>
                </div>
            </header>
            <UploadBox />
        </div>
    );
}
