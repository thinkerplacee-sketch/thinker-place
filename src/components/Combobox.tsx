import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ComboboxProps {
  options: string[];
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}

export function Combobox({ options, value, onChange, placeholder = "Select an option...", className }: ComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);

  // Filter options based on search term and limit to 100 to avoid rendering lag
  const filteredOptions = useMemo(() => {
    const term = searchTerm.toLowerCase();
    const filtered = options.filter(opt => opt.toLowerCase().includes(term));
    return filtered.slice(0, 100);
  }, [options, searchTerm]);

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        onChange(searchTerm);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchTerm, onChange]);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm(value);
      setHighlightedIndex(-1);
    }
  }, [value, isOpen]);

  // Scroll active item into view
  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && listboxRef.current) {
      const activeEl = listboxRef.current.children[highlightedIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex, isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev < filteredOptions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        const opt = filteredOptions[highlightedIndex];
        setSearchTerm(opt);
        onChange(opt);
        setIsOpen(false);
      } else {
        onChange(searchTerm);
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSearchTerm(value);
    }
  };

  return (
    <div className={`relative w-full ${className || ''}`} ref={containerRef}>
      <div className="relative flex items-center group">
        <div className="absolute left-3.5 text-slate-400 group-focus-within:text-indigo-600 transition-colors pointer-events-none">
          <Search className="w-4 h-4" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
            onChange(e.target.value);
            setHighlightedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800 shadow-sm hover:border-slate-300"
        />
        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen) inputRef.current?.focus();
          }}
          className="absolute right-2.5 text-slate-400 hover:text-slate-600 focus:outline-none p-1.5 rounded-md hover:bg-slate-100 transition-colors"
        >
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl max-h-64 overflow-y-auto overflow-x-hidden p-1.5 ring-1 ring-black/5 custom-scrollbar"
          >
            <div ref={listboxRef} className="flex flex-col gap-0.5">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onMouseEnter={() => setHighlightedIndex(i)}
                    onClick={() => {
                      setSearchTerm(opt);
                      onChange(opt);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 text-sm rounded-lg flex justify-between items-center transition-all ${
                      highlightedIndex === i ? 'bg-indigo-50 text-indigo-700' : 
                      value === opt ? 'bg-slate-50 text-slate-900 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`truncate pr-4 ${highlightedIndex === i ? 'font-medium' : ''}`}>{opt}</span>
                    {value === opt && <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />}
                  </button>
                ))
              ) : (
                <div className="px-3 py-8 text-sm text-center text-slate-500 flex flex-col items-center gap-3">
                  <div className="p-3 bg-slate-100 rounded-full">
                    <Search className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <span className="block font-medium text-slate-700 mb-1">No exact matches found</span>
                    <span className="text-xs text-slate-400">Press enter to use "<span className="font-medium text-slate-600">{searchTerm}</span>"</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
