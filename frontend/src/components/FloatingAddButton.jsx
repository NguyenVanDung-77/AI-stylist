import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Camera, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function FloatingAddButton() {
    const { user } = useAuth();
    const location = useLocation();
    const hiddenPaths = ['/', '/login', '/onboarding', '/add-item', '/color-harmony', '/profile', '/cleanup', '/try-on'];

    if (!user || hiddenPaths.includes(location.pathname)) return null;

    return (
        <Link
            to="/add-item"
            className="group fixed bottom-6 right-6 z-40 flex h-16 w-16 items-center justify-center rounded-full bg-gray-950 text-white shadow-[0_20px_55px_rgba(236,72,153,0.38)] transition-transform hover:-translate-y-1"
            title="Thêm đồ vào tủ"
        >
            <Camera className="h-7 w-7 text-pink-200 transition-transform group-hover:scale-105" />
            <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-pink-500 shadow-lg">
                <Plus className="h-4 w-4" />
            </span>
        </Link>
    );
}
