import { useGameStore } from '../../store/gameStore';

function formatNumber(value: number): string {
  if (value < 1000) return Math.floor(value).toString();
  
  const suffixes = ['', 'K', 'M', 'B', 'T', 'aa', 'ab', 'ac'];
  const tier = Math.floor(Math.log10(value) / 3);
  const suffix = suffixes[tier] || `e${tier * 3}`;
  const scaled = value / Math.pow(1000, tier);
  
  return scaled.toFixed(scaled < 10 ? 2 : scaled < 100 ? 1 : 0) + suffix;
}

export function HUD() {
  const { vibeCoins, stackCount, stackCapacity, currentLevel } = useGameStore();

  return (
    <div className="absolute top-0 left-0 right-0 p-4 pointer-events-none">
      <div className="flex justify-between items-start">
        {/* Left side - Currencies */}
        <div className="flex flex-col gap-2">
          <div className="bg-slate-800/90 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2 border border-slate-700">
            <span className="text-cyan-400 text-xl font-bold">$</span>
            <span className="text-white font-mono text-lg">
              {formatNumber(vibeCoins)}
            </span>
            <span className="text-slate-400 text-xs">VIBE</span>
          </div>
          
          <div className="bg-slate-800/90 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2 border border-slate-700">
            <span className="text-purple-400 text-xl">📦</span>
            <span className="text-white font-mono text-lg">
              {stackCount}/{stackCapacity}
            </span>
          </div>
        </div>

        {/* Right side - Level */}
        <div className="bg-slate-800/90 backdrop-blur-sm rounded-xl px-4 py-2 border border-slate-700">
          <span className="text-slate-400 text-xs">LVL</span>
          <span className="text-white font-bold text-xl ml-2">{currentLevel}</span>
        </div>
      </div>
      
      {/* Bottom center - Controls hint */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2">
        <div className="bg-slate-800/70 backdrop-blur-sm rounded-lg px-4 py-2 text-slate-400 text-sm">
          <span className="hidden md:inline">WASD or Arrow Keys to move</span>
          <span className="md:hidden">Touch and drag to move</span>
        </div>
      </div>
    </div>
  );
}
