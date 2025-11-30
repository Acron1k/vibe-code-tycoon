import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useAuthStore } from '../../store/authStore';
import { AuthModal } from './AuthModal';
import { UpgradePanel } from './UpgradePanel';
import { AgentPanel } from './AgentPanel';
import { ZonePanel } from './ZonePanel';
import { ToastContainer } from './Toast';

function formatNumber(value: number): string {
  if (value < 1000) return Math.floor(value).toString();
  
  const suffixes = ['', 'K', 'M', 'B', 'T', 'aa', 'ab', 'ac'];
  const tier = Math.floor(Math.log10(value) / 3);
  const suffix = suffixes[tier] || `e${tier * 3}`;
  const scaled = value / Math.pow(1000, tier);
  
  return scaled.toFixed(scaled < 10 ? 2 : scaled < 100 ? 1 : 0) + suffix;
}

export function HUD() {
  const { vibeCoins, stackCount, stackCapacity, resourceType, currentLevel, isDirty, lastSaveAt, hireAgent, agents, unlockedZones } = useGameStore();
  const { user, logout } = useAuthStore();
  const [showAuth, setShowAuth] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showUpgrades, setShowUpgrades] = useState(false);
  const [showAgents, setShowAgents] = useState(false);
  const [showZones, setShowZones] = useState(false);

  const timeSinceSave = lastSaveAt ? Math.floor((Date.now() - lastSaveAt) / 1000) : null;

  return (
    <>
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
            
            <div className={`bg-slate-800/90 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2 border ${resourceType === 1 ? 'border-emerald-500' : 'border-slate-700'}`}>
              <span className={`text-xl ${resourceType === 1 ? 'text-emerald-400' : 'text-purple-400'}`}>
                {resourceType === 1 ? '💎' : '📦'}
              </span>
              <span className="text-white font-mono text-lg">
                {stackCount}/{stackCapacity}
              </span>
              {stackCount > 0 && (
                <span className={`text-xs ${resourceType === 1 ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {resourceType === 1 ? 'Code' : 'Prompts'}
                </span>
              )}
            </div>
            
            {/* Upgrades button */}
            <button
              onClick={() => setShowUpgrades(true)}
              className="pointer-events-auto bg-purple-600/90 hover:bg-purple-500 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2 border border-purple-500/50 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <span className="text-xl">⬆️</span>
              <span className="text-white font-semibold text-sm">Upgrades</span>
            </button>

            {/* Agents button */}
            <button
              onClick={() => setShowAgents(true)}
              className="pointer-events-auto bg-green-600/90 hover:bg-green-500 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2 border border-green-500/50 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <span className="text-xl">🤖</span>
              <span className="text-white font-semibold text-sm">Agents ({agents.length})</span>
            </button>

            {/* Zones button */}
            <button
              onClick={() => setShowZones(true)}
              className="pointer-events-auto bg-amber-600/90 hover:bg-amber-500 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2 border border-amber-500/50 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <span className="text-xl">🏢</span>
              <span className="text-white font-semibold text-sm">Zones ({unlockedZones.length}/4)</span>
            </button>
          </div>

          {/* Right side - User & Level */}
          <div className="flex flex-col gap-2 items-end">
            {/* User menu */}
            <div className="relative pointer-events-auto">
              {user ? (
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="bg-slate-800/90 backdrop-blur-sm rounded-xl px-4 py-2 border border-slate-700 flex items-center gap-2 hover:border-cyan-500/50 transition-colors"
                >
                  <span className="text-cyan-400">👤</span>
                  <span className="text-white text-sm">{user.username}</span>
                </button>
              ) : (
                <button
                  onClick={() => setShowAuth(true)}
                  className="bg-cyan-600/90 hover:bg-cyan-500 backdrop-blur-sm rounded-xl px-4 py-2 text-white text-sm font-semibold transition-colors"
                >
                  Login
                </button>
              )}
              
              {/* Dropdown menu */}
              {showUserMenu && user && (
                <div className="absolute top-full right-0 mt-2 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-xl z-50">
                  <div className="px-4 py-2 border-b border-slate-700">
                    <div className="text-white text-sm">{user.email}</div>
                  </div>
                  <button
                    onClick={() => { logout(); setShowUserMenu(false); }}
                    className="w-full px-4 py-2 text-left text-red-400 hover:bg-slate-700 text-sm"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>

            {/* Level */}
            <div className="bg-slate-800/90 backdrop-blur-sm rounded-xl px-4 py-2 border border-slate-700">
              <span className="text-slate-400 text-xs">LVL</span>
              <span className="text-white font-bold text-xl ml-2">{currentLevel}</span>
            </div>

            {/* Save indicator */}
            {user && (
              <div className="bg-slate-800/90 backdrop-blur-sm rounded-lg px-3 py-1 border border-slate-700 flex items-center gap-2">
                {isDirty ? (
                  <>
                    <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                    <span className="text-yellow-400 text-xs">Unsaved</span>
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 bg-green-400 rounded-full" />
                    <span className="text-green-400 text-xs">
                      {timeSinceSave !== null && timeSinceSave < 60 
                        ? 'Saved' 
                        : `Saved ${Math.floor((timeSinceSave || 0) / 60)}m ago`}
                    </span>
                  </>
                )}
              </div>
            )}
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

      {/* Auth Modal */}
      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={() => setShowAuth(false)}
        />
      )}

      {/* Upgrades Panel */}
      <UpgradePanel isOpen={showUpgrades} onClose={() => setShowUpgrades(false)} />

      {/* Agents Panel */}
      <AgentPanel 
        isOpen={showAgents} 
        onClose={() => setShowAgents(false)}
        onHire={(type) => {
          hireAgent(type);
        }}
      />

      {/* Zones Panel */}
      <ZonePanel isOpen={showZones} onClose={() => setShowZones(false)} />

      {/* Toast Container */}
      <ToastContainer />
    </>
  );
}
