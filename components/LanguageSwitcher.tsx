import React, { useContext } from 'react';
import { LanguageContext } from '../contexts/LanguageContext';
import { useTranslations } from '../hooks/useTranslations';
import { GlobeIcon } from './icons';

export const LanguageSwitcher: React.FC = () => {
  const context = useContext(LanguageContext);
  const t = useTranslations();

  if (!context) return null;

  const { language, setLanguage } = context;

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'kn' : 'en');
  };

  return (
    <button
      onClick={toggleLanguage}
      className="absolute top-4 right-4 z-10 flex items-center gap-2 px-3 py-2 bg-black/50 border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors"
      aria-label="Toggle language"
    >
      <GlobeIcon className="w-5 h-5" />
      <span className="font-semibold">{language === 'en' ? t.switchToKannada : t.switchToEnglish}</span>
    </button>
  );
};
