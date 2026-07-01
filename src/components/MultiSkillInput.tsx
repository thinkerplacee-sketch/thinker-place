import React, { useState, KeyboardEvent } from 'react';
import { X, Plus } from 'lucide-react';

interface Props {
  skills: string[];
  onChange: (skills: string[]) => void;
  required?: boolean;
  placeholder?: string;
}

export const MultiSkillInput: React.FC<Props> = ({ skills = [], onChange, required = false, placeholder = 'Type a skill and press Enter or comma...' }) => {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = (e?: React.MouseEvent) => {
    e?.preventDefault();
    const newSkill = inputValue.trim().replace(/,$/, '');
    if (newSkill && !skills.includes(newSkill)) {
      onChange([...skills, newSkill]);
    }
    setInputValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleRemove = (skillToRemove: string) => {
    onChange(skills.filter(s => s !== skillToRemove));
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2 focus-within:ring-2 focus-within:ring-indigo-500 transition-colors">
      {skills.length > 0 ? (
        <div className="flex flex-wrap gap-2 mb-2">
          {skills.map((skill, index) => (
            <span key={index} className="flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 text-xs font-bold rounded-full border border-indigo-200 dark:border-indigo-700/50 shadow-sm">
              {skill}
              <button type="button" onClick={() => handleRemove(skill)} className="hover:text-indigo-900 dark:hover:text-indigo-200 transition-colors focus:outline-none">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      ) : required ? (
        <div className="text-xs text-rose-500 font-medium px-2 py-1 mb-1">At least 1 skill is required</div>
      ) : null}
      <div className="flex items-center gap-2">
        <input 
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 bg-transparent border-none outline-none text-sm px-2 py-1 text-slate-800 dark:text-slate-200"
        />
        <button type="button" onClick={handleAdd} className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors focus:outline-none">
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
