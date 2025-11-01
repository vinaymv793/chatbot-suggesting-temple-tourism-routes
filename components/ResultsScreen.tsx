
import React from 'react';
import { TempleRoute } from '../types';
import { ChevronRightIcon } from './icons';
import { useTranslations } from '../hooks/useTranslations';

interface ResultsScreenProps {
  routes: TempleRoute[];
  onSelectRoute: (route: TempleRoute) => void;
  onNewSearch: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({ routes, onSelectRoute, onNewSearch }) => {
  const t = useTranslations();
  
  return (
    <div className="w-full max-w-4xl bg-black/50 rounded-2xl shadow-2xl backdrop-blur-lg border border-white/10 overflow-hidden">
      <div className="p-6 border-b border-white/10">
        <h2 className="text-2xl font-bold text-white text-center">{t.resultsScreenTitle}</h2>
        <p className="text-gray-300 text-center mt-1">{t.resultsScreenSubtitle}</p>
      </div>
      
      <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
        {routes.map((route, index) => (
          <div
            key={index}
            onClick={() => onSelectRoute(route)}
            className="bg-gray-800/50 rounded-lg overflow-hidden group cursor-pointer transition-all duration-300 hover:shadow-amber-500/20 hover:shadow-lg hover:border-amber-500 border border-transparent"
          >
            <img src={route.image} alt={route.name} className="w-full h-48 object-cover group-hover:opacity-90 transition-opacity" />
            <div className="p-4">
              <h3 className="text-xl font-semibold text-white">{route.name}</h3>
              <p className="text-gray-400 mt-2 text-sm">{route.description}</p>
            </div>
            <div className="p-4 bg-white/5 flex justify-end items-center">
                <span className="text-amber-400 font-semibold text-sm mr-2 group-hover:mr-4 transition-all">{t.exploreInChat}</span>
                <ChevronRightIcon className="w-5 h-5 text-amber-400"/>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-black/30 text-center">
        <button
          onClick={onNewSearch}
          className="bg-gray-700 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
        >
          {t.newSearch}
        </button>
      </div>
    </div>
  );
};
