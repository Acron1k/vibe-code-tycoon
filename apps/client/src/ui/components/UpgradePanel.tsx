import { useGameStore } from '../../store/gameStore';
import { UPGRADES, getUpgradeCost, canAffordUpgrade } from '../../game/upgrades';

interface UpgradePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatNumber(value: number): string {
  if (value < 1000) return Math.floor(value).toString();
  const suffixes = ['', 'K', 'M', 'B', 'T'];
  const tier = Math.floor(Math.log10(value) / 3);
  const suffix = suffixes[tier] || `e${tier * 3}`;
  const scaled = value / Math.pow(1000, tier);
  return scaled.toFixed(scaled < 10 ? 1 : 0) + suffix;
}

export function UpgradePanel({ isOpen, onClose }: UpgradePanelProps) {
  const { vibeCoins, upgrades, purchaseUpgrade } = useGameStore();

  if (!isOpen) return null;

  const upgradeList = Object.values(UPGRADES);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-slate-700">
          <h2 className="text-xl font-bold text-cyan-400">Upgrades</h2>
          <div className="flex items-center gap-4">
            <div className="text-white">
              <span className="text-cyan-400 font-bold">$</span>
              {formatNumber(vibeCoins)} VIBE
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white text-2xl leading-none"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Upgrades List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {upgradeList.map((upgrade) => {
            const currentLevel = upgrades[upgrade.id] || 0;
            const cost = getUpgradeCost(upgrade, currentLevel);
            const canAfford = canAffordUpgrade(vibeCoins, upgrade, currentLevel);
            const isMaxed = currentLevel >= upgrade.maxLevel;

            return (
              <div
                key={upgrade.id}
                className={`bg-slate-800 rounded-xl p-4 border transition-colors ${
                  isMaxed
                    ? 'border-green-500/30'
                    : canAfford
                    ? 'border-cyan-500/50 hover:border-cyan-400'
                    : 'border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{upgrade.icon}</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-white font-semibold">{upgrade.name}</h3>
                        <p className="text-slate-400 text-sm">{upgrade.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-cyan-400 text-sm">
                          Lv. {currentLevel}/{upgrade.maxLevel}
                        </div>
                        <div className="text-purple-400 text-sm">
                          {upgrade.effectDescription(currentLevel)}
                        </div>
                      </div>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="mt-2 h-1 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-cyan-500 transition-all"
                        style={{ width: `${(currentLevel / upgrade.maxLevel) * 100}%` }}
                      />
                    </div>

                    {/* Buy button */}
                    <div className="mt-3 flex justify-between items-center">
                      {isMaxed ? (
                        <span className="text-green-400 text-sm font-semibold">MAX LEVEL</span>
                      ) : (
                        <>
                          <span className="text-slate-400 text-sm">
                            Next: {upgrade.effectDescription(currentLevel + 1)}
                          </span>
                          <button
                            onClick={() => purchaseUpgrade(upgrade.id)}
                            disabled={!canAfford}
                            className={`px-4 py-1.5 rounded-lg font-semibold text-sm transition-colors ${
                              canAfford
                                ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            ${formatNumber(cost)}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
