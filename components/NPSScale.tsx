import React from 'react';

interface NPSScaleProps {
  selectedScore: number | null;
  onSelect: (score: number) => void;
}

export const NPSScale: React.FC<NPSScaleProps> = ({ selectedScore, onSelect }) => {
  const scores = Array.from({ length: 10 }, (_, i) => i + 1);

  return (
    <div className="w-full py-8">
      <div className="flex flex-wrap justify-center gap-2 md:gap-4">
        {scores.map((score) => {
          // Dynamic styling based on score range
          let baseColorClass = "bg-slate-800 border-slate-600 text-slate-400 hover:border-omega-accent hover:text-omega-accent hover:bg-slate-700";
          let activeColorClass = "";

          // Override colors specifically for visual feedback
          if (selectedScore === score) {
             if (score <= 4) activeColorClass = "bg-red-600 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]";
             else if (score <= 7) activeColorClass = "bg-yellow-500 border-yellow-400 text-black shadow-[0_0_15px_rgba(234,179,8,0.5)]";
             else activeColorClass = "bg-green-600 border-green-500 text-white shadow-[0_0_15px_rgba(22,163,74,0.5)]";
          }

          const isSelected = selectedScore === score;

          return (
            <button
              key={score}
              onClick={() => onSelect(score)}
              type="button"
              className={`
                w-10 h-10 md:w-14 md:h-14 rounded-full border-2 flex items-center justify-center text-lg font-bold transition-all duration-200 transform hover:scale-110
                ${isSelected ? activeColorClass : baseColorClass}
              `}
            >
              {score}
            </button>
          );
        })}
      </div>
      <div className="flex justify-between w-full max-w-2xl mx-auto mt-4 px-2 text-xs md:text-sm font-medium text-slate-400 uppercase tracking-widest">
        <span>Nada Probable</span>
        <span>Muy Probable</span>
      </div>
    </div>
  );
};