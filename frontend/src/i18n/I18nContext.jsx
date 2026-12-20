import React, { createContext, useContext, useMemo, useState } from 'react';
import { optionLabels, translations } from './translations';

const I18nContext = createContext(null);

function format(template, params = {}) {
    return String(template).replace(/\{(\w+)\}/g, (_, key) => params[key] ?? '');
}

export function I18nProvider({ children }) {
    const [language, setLanguageState] = useState('vi');

    const setLanguage = () => {
        setLanguageState('vi');
        localStorage.setItem('language', 'vi');
    };

    const value = useMemo(() => {
        const t = (key, params) => {
            const fallback = translations.en[key] || key;
            return format(translations[language]?.[key] || fallback, params);
        };

        const option = (group, valueKey) => {
            if (!valueKey) return '';
            return optionLabels[group]?.[valueKey]?.[language]
                || optionLabels[group]?.[valueKey]?.en
                || valueKey;
        };

        return { language, setLanguage, t, option };
    }, [language]);

    return (
        <I18nContext.Provider value={value}>
            {children}
        </I18nContext.Provider>
    );
}

export function useI18n() {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error('useI18n must be used inside I18nProvider');
    }
    return context;
}
