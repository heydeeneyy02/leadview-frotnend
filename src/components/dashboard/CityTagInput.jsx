import { useState } from 'react';
import { X, MapPin } from 'lucide-react';
import { AVAILABLE_CITIES } from '../../data/mockLeads';

export default function CityTagInput({ selectedCities, onChange }) {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const addCity = (cityName) => {
    const trimmed = cityName.trim();
    if (!trimmed) return;
    const exists = selectedCities.some(
      (c) => c.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      onChange([...selectedCities, trimmed]);
    }
    setInputValue('');
  };

  const removeCity = (cityToRemove) => {
    onChange(selectedCities.filter((c) => c !== cityToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (inputValue.trim()) {
        addCity(inputValue);
      }
    } else if (e.key === 'Backspace' && !inputValue && selectedCities.length > 0) {
      removeCity(selectedCities[selectedCities.length - 1]);
    }
  };

  const unusedSuggestions = AVAILABLE_CITIES.filter(
    (city) =>
      !selectedCities.some((s) => s.toLowerCase() === city.toLowerCase()) &&
      city.toLowerCase().includes(inputValue.trim().toLowerCase())
  );

  return (
    <div className="relative">
      <div
        className="flex min-h-[40px] flex-wrap items-center gap-1.5 rounded-xl border border-[#DFBCC8] bg-white px-2.5 py-1.5 transition hover:border-[#C995A7] focus-within:border-[#9E2049] focus-within:ring-2 focus-within:ring-[#9E2049]/20 dark:border-[#322d3d] dark:bg-[#24212c] dark:hover:border-[#6E263D] dark:focus-within:border-[#F7B5C3]"
        onClick={() => setShowSuggestions(true)}
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6E4E58] dark:text-[#c4bed0]" />

        {selectedCities.map((city) => (
          <span
            key={city}
            className="inline-flex items-center gap-1 rounded-lg border border-[#F7B5C3] bg-[#FDF2F4] px-2 py-0.5 text-xs font-semibold text-[#8B1E3F] dark:border-[#6E263D] dark:bg-[#3A1422] dark:text-[#F7B5C3]"
          >
            {city}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeCity(city);
              }}
              className="rounded-full p-0.5 text-[#8B1E3F]/75 transition hover:bg-[#F7B5C3]/40 hover:text-[#6E1631] dark:text-[#F7B5C3] dark:hover:bg-white/10"
              aria-label={`Remove ${city}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}

        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => {
            setTimeout(() => setShowSuggestions(false), 150);
          }}
          onKeyDown={handleKeyDown}
          placeholder={selectedCities.length === 0 ? 'Add city (e.g. Chennai)...' : 'Add city...'}
          className="min-w-[100px] flex-1 bg-transparent text-xs text-[#221016] placeholder-[#6E4E58]/70 outline-none dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/70"
        />
      </div>

      {showSuggestions && unusedSuggestions.length > 0 && (
        <div className="absolute left-0 right-0 z-20 mt-1 rounded-xl border border-[#F0D5DC] bg-white p-1 shadow-lg dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)]">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#6E4E58] dark:text-[#c4bed0]">
            Suggested Cities
          </div>
          <div className="flex flex-wrap gap-1 p-1">
            {unusedSuggestions.map((city) => (
              <button
                key={city}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addCity(city);
                }}
                className="rounded-lg border border-[#F0D5DC] bg-[#FBF4F6] px-2.5 py-1 text-xs font-medium text-[#221016] transition hover:border-[#F7B5C3] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]"
              >
                + {city}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
