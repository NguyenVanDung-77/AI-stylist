import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const weatherLocations = [
    { id: 'quy-nhon', label: 'Quy Nhơn', detail: 'Bình Định', city: 'Quy Nhon,VN', lat: 13.782, lon: 109.219 },
    { id: 'da-nang', label: 'Đà Nẵng', detail: 'Việt Nam', city: 'Da Nang,VN', lat: 16.0678, lon: 108.2208 },
    { id: 'nha-trang', label: 'Nha Trang', detail: 'Khánh Hòa', city: 'Nha Trang,VN', lat: 12.2388, lon: 109.1967 },
    { id: 'hcm', label: 'TP.HCM', detail: 'Việt Nam', city: 'Ho Chi Minh City,VN', lat: 10.7769, lon: 106.7009 },
    { id: 'ha-noi', label: 'Hà Nội', detail: 'Việt Nam', city: 'Hanoi,VN', lat: 21.0278, lon: 105.8342 },
    { id: 'da-lat', label: 'Đà Lạt', detail: 'Lâm Đồng', city: 'Da Lat,VN', lat: 11.9404, lon: 108.4583 }
];

const WeatherContext = createContext(null);

function classifyWeather(weather) {
    if (!weather) return 'mild';
    const comfortTemp = Number(weather.feelsLike ?? weather.temp);
    const isHot = weather.isHot || comfortTemp >= 30;
    const isCool = weather.isCool || comfortTemp <= 20;

    if (isHot) return 'hot';
    if (weather.isNight) return 'night';
    if (weather.isRain) return 'rain';
    if (isCool) return 'cool';
    if (weather.isCloudy) return 'cloudy';
    return 'mild';
}

export function WeatherProvider({ children }) {
    const { token, user } = useAuth();
    const [locationId, setLocationId] = useState(() => localStorage.getItem('weatherLocationId') || 'quy-nhon');
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const location = weatherLocations.find(item => item.id === locationId) || weatherLocations[0];
    const theme = classifyWeather(weather);

    const fetchWeather = async (nextLocation = location) => {
        if (!token) return;
        setLoading(true);
        setError('');
        try {
            const res = await axios.get('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/weather/current', {
                headers: { Authorization: `Bearer ${token}` },
                params: {
                    city: nextLocation.city,
                    label: `${nextLocation.label}, ${nextLocation.detail}`,
                    lat: nextLocation.lat,
                    lon: nextLocation.lon
                }
            });
            setWeather(res.data.weather || null);
        } catch (err) {
            setWeather(null);
            setError(err.response?.data?.error || 'Không lấy được thời tiết');
        } finally {
            setLoading(false);
        }
    };

    const selectLocation = (id) => {
        const next = weatherLocations.find(item => item.id === id) || weatherLocations[0];
        setLocationId(next.id);
        localStorage.setItem('weatherLocationId', next.id);
        fetchWeather(next);
    };

    useEffect(() => {
        if (user && token) fetchWeather(location);
    }, [user, token]);

    useEffect(() => {
        document.body.dataset.weather = theme;
    }, [theme]);

    const value = useMemo(() => ({
        weather,
        weatherTheme: theme,
        location,
        locationId,
        locations: weatherLocations,
        loading,
        error,
        selectLocation,
        refreshWeather: () => fetchWeather(location)
    }), [weather, theme, locationId, loading, error]);

    return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useWeather() {
    const context = useContext(WeatherContext);
    if (!context) {
        throw new Error('useWeather must be used inside WeatherProvider');
    }
    return context;
}
