import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { AI_TOOLS, TOOL_CATEGORIES, type AITool, type ToolTier } from '../../game/tools';

interface ToolsPanelProps {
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

function formatEffect(tier: ToolTier): string {
  const { type, value } = tier.effect;
  switch (type) {
    case 'moveSpeed':
      return value === 1 ? 'Base speed' : `x${value} speed`;
    case 'vibeMultiplier':
      return value === 1 ? 'Base $VIBE' : `x${value} $VIBE`;
    case 'stackCapacity':
      return `${value} stack`;
    case 'pickupSpeed':
      return value === 1 ? 'Base pickup' : `x${value} pickup`;
    case 'autoCollect':
      return value === 0 ? 'No auto-collect' : `${value} range`;
    case 'maxAgents':
      return `${value} agent${value > 1 ? 's' : ''} max`;
    default:
      return `${value}`;
  }
}

export function ToolsPanel({ isOpen, onClose }: ToolsPanelProps) {
  const { vibeCoins, currentLevel, subscriptions, purchaseSubscription } = useGameStore();
  const [activeCategory, setActiveCategory] = useState<string>('ide');

  if (!isOpen) return null;

  const filteredTools = Object.values(AI_TOOLS).filter(
    (tool) => tool.category === activeCategory
  );

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-purple-500/30 rounded-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-slate-700">
          <h2 className="text-xl font-bold text-purple-400">AI Tools</h2>
          <div className="flex items-center gap-4">
            <div className="text-white">
              <span className="text-cyan-400 font-bold">$</span>
              {formatNumber(vibeCoins)} VIBE
            </div>
            <div className="text-slate-400 text-sm">
              Lvl {currentLevel}
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white text-2xl leading-none"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex border-b border-slate-700">
          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeCategory === cat.id
                  ? 'text-purple-400 border-b-2 border-purple-400 bg-slate-800/50'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="mr-1">{cat.icon}</span>
              {cat.name}
            </button>
          ))}
        </div>

        {/* Tools List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              currentTierId={subscriptions[tool.id] || 'free'}
              vibeCoins={vibeCoins}
              playerLevel={currentLevel}
              onUpgrade={(tierId) => purchaseSubscription(tool.id, tierId)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface ToolCardProps {
  tool: AITool;
  currentTierId: string;
  vibeCoins: number;
  playerLevel: number;
  onUpgrade: (tierId: string) => void;
}

function ToolCard({ tool, currentTierId, vibeCoins, playerLevel, onUpgrade }: ToolCardProps) {
  const currentTierIndex = tool.tiers.findIndex((t) => t.id === currentTierId);

  return (
    <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
      {/* Tool Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className="text-3xl">{tool.icon}</div>
        <div className="flex-1">
          <h3 className="text-white font-semibold">{tool.name}</h3>
          <p className="text-slate-400 text-sm">{tool.description}</p>
        </div>
      </div>

      {/* Tiers */}
      <div className="space-y-2">
        {tool.tiers.map((tier, index) => {
          const isCurrent = tier.id === currentTierId;
          const isPurchased = index < currentTierIndex;
          const isNext = index === currentTierIndex + 1;
          const isLocked = playerLevel < tier.requiredLevel;
          const canAfford = vibeCoins >= tier.cost;

          return (
            <div
              key={tier.id}
              className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
                isCurrent
                  ? 'bg-purple-600/20 border border-purple-500/50'
                  : isPurchased
                  ? 'bg-slate-700/30 opacity-50'
                  : isLocked
                  ? 'bg-slate-700/20 opacity-60'
                  : 'bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-2">
                {/* Status indicator */}
                <div
                  className={`w-3 h-3 rounded-full ${
                    isCurrent
                      ? 'bg-purple-500'
                      : isPurchased
                      ? 'bg-green-500'
                      : isLocked
                      ? 'bg-slate-600'
                      : 'bg-slate-500'
                  }`}
                />
                <span className={`text-sm ${isCurrent ? 'text-white font-medium' : 'text-slate-300'}`}>
                  {tier.name}
                </span>
                {isLocked && (
                  <span className="text-xs text-amber-400 ml-1">
                    Lvl {tier.requiredLevel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">{formatEffect(tier)}</span>
                
                {isCurrent ? (
                  <span className="text-xs text-purple-400 font-semibold px-2 py-1 bg-purple-500/20 rounded">
                    CURRENT
                  </span>
                ) : isPurchased ? (
                  <span className="text-xs text-green-400">OWNED</span>
                ) : isLocked ? (
                  <span className="text-xs text-amber-400 px-2 py-1 bg-amber-500/10 rounded">
                    LOCKED
                  </span>
                ) : isNext ? (
                  <button
                    onClick={() => onUpgrade(tier.id)}
                    disabled={!canAfford}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                      canAfford
                        ? 'bg-purple-600 hover:bg-purple-500 text-white'
                        : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    ${formatNumber(tier.cost)}
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">${formatNumber(tier.cost)}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
