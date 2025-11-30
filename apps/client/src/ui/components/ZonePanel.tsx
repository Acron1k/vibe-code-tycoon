import { useGameStore } from '../../store/gameStore';
import { useToastStore } from './Toast';

interface Zone {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
}

const ZONES: Zone[] = [
  {
    id: 'storage',
    name: 'Storage Room',
    description: 'Extra shelves for resources. +20% stack capacity.',
    cost: 10000,
    icon: '📦',
  },
  {
    id: 'meeting',
    name: 'Meeting Room',
    description: 'Boost agent efficiency by 15%.',
    cost: 25000,
    icon: '🤝',
  },
  {
    id: 'serverfarm',
    name: 'Server Farm',
    description: 'Additional processing power. Unlocks more servers.',
    cost: 50000,
    icon: '🖥️',
  },
];

function formatNumber(value: number): string {
  if (value < 1000) return Math.floor(value).toString();
  const suffixes = ['', 'K', 'M', 'B', 'T'];
  const tier = Math.floor(Math.log10(value) / 3);
  const suffix = suffixes[tier] || `e${tier * 3}`;
  const scaled = value / Math.pow(1000, tier);
  return scaled.toFixed(scaled < 10 ? 1 : 0) + suffix;
}

export function ZonePanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { vibeCoins, unlockedZones, unlockZone } = useGameStore();
  const { addToast } = useToastStore();

  if (!isOpen) return null;

  const handleUnlock = (zone: Zone) => {
    if (unlockZone(zone.id)) {
      addToast(`${zone.name} unlocked!`, 'success');
    } else {
      addToast(`Not enough $VIBE!`, 'error');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div 
        className="bg-slate-800/95 rounded-2xl border border-slate-700 p-6 w-full max-w-md
          animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span>🏢</span> Office Zones
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl transition-colors"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          {ZONES.map((zone) => {
            const isUnlocked = unlockedZones.includes(zone.id);
            const canAfford = vibeCoins >= zone.cost;

            return (
              <div
                key={zone.id}
                className={`
                  p-4 rounded-xl border transition-all duration-200
                  ${isUnlocked
                    ? 'bg-emerald-900/30 border-emerald-700'
                    : canAfford
                    ? 'bg-slate-700/50 border-slate-600 hover:border-cyan-500'
                    : 'bg-slate-900/50 border-slate-800 opacity-60'
                  }
                `}
              >
                <div className="flex items-start gap-4">
                  <div className="text-3xl">{zone.icon}</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <h3 className="text-white font-semibold">{zone.name}</h3>
                      {isUnlocked ? (
                        <span className="text-emerald-400 text-sm font-medium">✓ Unlocked</span>
                      ) : (
                        <span className={`text-sm font-mono ${canAfford ? 'text-cyan-400' : 'text-slate-500'}`}>
                          {formatNumber(zone.cost)} $VIBE
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm mb-3">{zone.description}</p>
                    {!isUnlocked && (
                      <button
                        onClick={() => handleUnlock(zone)}
                        disabled={!canAfford}
                        className={`
                          w-full py-2 rounded-lg font-semibold text-sm transition-all duration-200
                          ${canAfford
                            ? 'bg-cyan-600 hover:bg-cyan-500 text-white hover:scale-[1.02] active:scale-[0.98]'
                            : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                          }
                        `}
                      >
                        {canAfford ? 'Unlock Zone' : 'Not Enough $VIBE'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-700">
          <div className="text-slate-400 text-sm text-center">
            Your balance: <span className="text-cyan-400 font-mono">{formatNumber(vibeCoins)}</span> $VIBE
          </div>
        </div>
      </div>
    </div>
  );
}
