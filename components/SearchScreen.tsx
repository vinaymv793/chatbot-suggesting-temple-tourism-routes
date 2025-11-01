
import React, { useState } from 'react';
import { SendIcon, BotIcon } from './icons';
import { useTranslations } from '../hooks/useTranslations';

interface SearchScreenProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  error: string | null;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({ onSearch, isLoading, error }) => {
  const [query, setQuery] = useState('');
  const t = useTranslations();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  return (
    <div className="w-full max-w-2xl bg-black/50 rounded-2xl shadow-2xl backdrop-blur-lg border border-white/10 overflow-hidden transform transition-all duration-500 ease-in-out">
      <div className="p-8 text-center">
        <div className="flex justify-center items-center mb-6">
          <BotIcon className="w-16 h-16 text-amber-400" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          {t.searchScreenTitle}
        </h1>
        <p className="text-gray-300 mb-8">
          {t.searchScreenSubtitle}
        </p>
        <p className="text-gray-400 mb-8 text-sm">
          {t.searchScreenExamples}
        </p>
      </div>

      <div className="p-4 bg-white/5">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchScreenPlaceholder}
            className="w-full bg-gray-800/50 text-white placeholder-gray-400 rounded-lg px-4 py-3 border border-gray-600 focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="bg-amber-500 text-gray-900 font-bold rounded-lg p-3 disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-amber-400 transition-all duration-300 shrink-0"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
            ) : (
              <SendIcon className="w-6 h-6" />
            )}
          </button>
        </form>
        {error && <p className="text-red-400 mt-3 text-center">{error}</p>}
      </div>
    </div>
  );
};
