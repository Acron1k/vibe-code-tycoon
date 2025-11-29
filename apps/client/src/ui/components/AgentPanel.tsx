import { useGameStore } from '../../store/gameStore';
import { AGENT_TYPES, canAffordAgent } from '../../game/agents';

interface AgentPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onHire: (agentType: string) => void;
}

function formatNumber(value: number): string {
  if (value < 1000) return Math.floor(value).toString();
  const suffixes = ['', 'K', 'M', 'B', 'T'];
  const tier = Math.floor(Math.log10(value) / 3);
  const suffix = suffixes[tier] || `e${tier * 3}`;
  const scaled = value / Math.pow(1000, tier);
  return scaled.toFixed(scaled < 10 ? 1 : 0) + suffix;
}

export function AgentPanel({ isOpen, onClose, onHire }: AgentPanelProps) {
  const { vibeCoins, agents } = useGameStore();

  if (!isOpen) return null;

  const agentList = Object.values(AGENT_TYPES);
  
  // Count agents by type
  const agentCounts = agents.reduce((acc, agent) => {
    acc[agent.type] = (acc[agent.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-slate-700">
          <h2 className="text-xl font-bold text-cyan-400">Hire AI Agents</h2>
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

        {/* Agent info */}
        <div className="px-4 py-2 bg-slate-800/50 border-b border-slate-700">
          <p className="text-slate-400 text-sm">
            Agents automatically collect and deliver resources for you!
          </p>
          <p className="text-cyan-400 text-sm mt-1">
            Active Agents: {agents.length}
          </p>
        </div>

        {/* Agent List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {agentList.map((agent) => {
            const canAfford = canAffordAgent(vibeCoins, agent);
            const owned = agentCounts[agent.id] || 0;

            return (
              <div
                key={agent.id}
                className={`bg-slate-800 rounded-xl p-4 border transition-colors ${
                  canAfford
                    ? 'border-cyan-500/50 hover:border-cyan-400'
                    : 'border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="text-4xl">{agent.icon}</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-white font-semibold">{agent.name}</h3>
                        <p className="text-slate-400 text-sm">{agent.description}</p>
                      </div>
                      {owned > 0 && (
                        <div className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded text-xs">
                          Owned: {owned}
                        </div>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="mt-2 flex gap-4 text-sm">
                      <div className="text-slate-400">
                        Speed: <span className="text-white">{agent.speed}</span>
                      </div>
                      <div className="text-slate-400">
                        Capacity: <span className="text-white">{agent.capacity}</span>
                      </div>
                    </div>

                    {/* Hire button */}
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={() => onHire(agent.id)}
                        disabled={!canAfford}
                        className={`px-4 py-1.5 rounded-lg font-semibold text-sm transition-colors ${
                          canAfford
                            ? 'bg-green-600 hover:bg-green-500 text-white'
                            : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        Hire ${formatNumber(agent.cost)}
                      </button>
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
