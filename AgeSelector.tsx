
import React from 'react';

interface AgeSelectorProps {
  selectedAges: number[];
  onChange: (ages: number[]) => void;
}

const AgeSelector: React.FC<AgeSelectorProps> = ({ selectedAges, onChange }) => {
  const toggleAge = (age: number) => {
    if (selectedAges.includes(age)) {
      onChange(selectedAges.filter(a => a !== age));
    } else {
      onChange([...selectedAges, age]);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-slate-700">추천 대상 (세)</span>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map(age => (
          <button
            key={age}
            onClick={() => toggleAge(age)}
            className={`w-10 h-10 rounded-full font-bold transition-all ${
              selectedAges.includes(age)
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-slate-400 border border-slate-200'
            }`}
          >
            {age}
          </button>
        ))}
      </div>
    </div>
  );
};

export default AgeSelector;
