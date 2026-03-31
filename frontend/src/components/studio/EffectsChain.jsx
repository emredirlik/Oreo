import React, { useState } from 'react';
import { Plus, Trash2, Settings, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../ui/button';

const EffectsChain = ({ track, onUpdate }) => {
  const [expandedFx, setExpandedFx] = useState(new Set());
  const [showAddMenu, setShowAddMenu] = useState(false);

  const availableEffects = [
    { id: 'reverb', name: 'Reverb', category: 'Space' },
    { id: 'delay', name: 'Delay', category: 'Space' },
    { id: 'eq', name: '3-Band EQ', category: 'Tone' },
    { id: 'compressor', name: 'Compressor', category: 'Dynamics' },
    { id: 'autoPitch', name: 'Auto-Pitch', category: 'Pitch' },
    { id: 'distortion', name: 'Distortion', category: 'Tone' },
    { id: 'chorus', name: 'Chorus', category: 'Modulation' },
    { id: 'phaser', name: 'Phaser', category: 'Modulation' }
  ];

  const addEffect = (effectId) => {
    const effect = availableEffects.find((e) => e.id === effectId);
    if (!effect) return;

    const newEffect = {
      id: `${effectId}-${Date.now()}`,
      type: effectId,
      name: effect.name,
      enabled: true,
      parameters: getDefaultParameters(effectId)
    };

    onUpdate({
      ...track,
      effects: [...(track.effects || []), newEffect]
    });
    setShowAddMenu(false);
  };

  const removeEffect = (effectId) => {
    onUpdate({
      ...track,
      effects: track.effects?.filter((e) => e.id !== effectId) || []
    });
  };

  const toggleEffect = (effectId) => {
    onUpdate({
      ...track,
      effects:
        track.effects?.map((e) =>
          e.id === effectId ? { ...e, enabled: !e.enabled } : e
        ) || []
    });
  };

  const updateEffectParameter = (effectId, paramName, value) => {
    onUpdate({
      ...track,
      effects:
        track.effects?.map((e) =>
          e.id === effectId
            ? { ...e, parameters: { ...e.parameters, [paramName]: value } }
            : e
        ) || []
    });
  };

  const toggleExpand = (effectId) => {
    setExpandedFx((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(effectId)) {
        newSet.delete(effectId);
      } else {
        newSet.add(effectId);
      }
      return newSet;
    });
  };

  const getDefaultParameters = (effectType) => {
    const defaults = {
      reverb: { mix: 30, decay: 2, preDelay: 0 },
      delay: { mix: 25, time: 0.5, feedback: 40 },
      eq: { low: 0, mid: 0, high: 0 },
      compressor: { threshold: -20, ratio: 4, attack: 0.003, release: 0.25 },
      autoPitch: { correction: 50, key: 'C', scale: 'Major' },
      distortion: { drive: 50, tone: 50, mix: 100 },
      chorus: { rate: 1.5, depth: 0.5, mix: 50 },
      phaser: { rate: 0.5, depth: 0.8, mix: 50 }
    };
    return defaults[effectType] || {};
  };

  const renderEffectControls = (effect) => {
    const params = effect.parameters || {};

    switch (effect.type) {
      case 'reverb':
        return (
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Mix</span>
                <span className="text-xs text-white">{params.mix}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={params.mix}
                onChange={(e) =>
                  updateEffectParameter(effect.id, 'mix', parseInt(e.target.value))
                }
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Decay</span>
                <span className="text-xs text-white">{params.decay}s</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={params.decay}
                onChange={(e) =>
                  updateEffectParameter(effect.id, 'decay', parseFloat(e.target.value))
                }
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              />
            </div>
          </div>
        );

      case 'delay':
        return (
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Mix</span>
                <span className="text-xs text-white">{params.mix}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={params.mix}
                onChange={(e) =>
                  updateEffectParameter(effect.id, 'mix', parseInt(e.target.value))
                }
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Time</span>
                <span className="text-xs text-white">{params.time}s</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="2"
                step="0.01"
                value={params.time}
                onChange={(e) =>
                  updateEffectParameter(effect.id, 'time', parseFloat(e.target.value))
                }
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Feedback</span>
                <span className="text-xs text-white">{params.feedback}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={params.feedback}
                onChange={(e) =>
                  updateEffectParameter(effect.id, 'feedback', parseInt(e.target.value))
                }
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              />
            </div>
          </div>
        );

      case 'eq':
        return (
          <div className="space-y-3">
            {['low', 'mid', 'high'].map((band) => (
              <div key={band}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-400 capitalize">{band}</span>
                  <span className="text-xs text-white">
                    {params[band] > 0 ? '+' : ''}
                    {params[band]} dB
                  </span>
                </div>
                <input
                  type="range"
                  min="-12"
                  max="12"
                  step="0.5"
                  value={params[band]}
                  onChange={(e) =>
                    updateEffectParameter(effect.id, band, parseFloat(e.target.value))
                  }
                  className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
                />
              </div>
            ))}
          </div>
        );

      case 'compressor':
        return (
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Threshold</span>
                <span className="text-xs text-white">{params.threshold} dB</span>
              </div>
              <input
                type="range"
                min="-60"
                max="0"
                value={params.threshold}
                onChange={(e) =>
                  updateEffectParameter(effect.id, 'threshold', parseInt(e.target.value))
                }
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Ratio</span>
                <span className="text-xs text-white">{params.ratio}:1</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                value={params.ratio}
                onChange={(e) =>
                  updateEffectParameter(effect.id, 'ratio', parseInt(e.target.value))
                }
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              />
            </div>
          </div>
        );

      case 'autoPitch':
        return (
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Correction</span>
                <span className="text-xs text-white">{params.correction}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={params.correction}
                onChange={(e) =>
                  updateEffectParameter(effect.id, 'correction', parseInt(e.target.value))
                }
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Key</label>
                <select
                  value={params.key}
                  onChange={(e) => updateEffectParameter(effect.id, 'key', e.target.value)}
                  className="w-full px-2 py-1 bg-slate-800 border border-slate-700 rounded text-xs text-white"
                >
                  {['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Scale</label>
                <select
                  value={params.scale}
                  onChange={(e) => updateEffectParameter(effect.id, 'scale', e.target.value)}
                  className="w-full px-2 py-1 bg-slate-800 border border-slate-700 rounded text-xs text-white"
                >
                  <option value="Major">Major</option>
                  <option value="Minor">Minor</option>
                  <option value="Chromatic">Chromatic</option>
                </select>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-xs text-slate-400 text-center py-2">
            Effect parameters coming soon
          </div>
        );
    }
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-white">Effects Chain</h3>
        <div className="relative">
          <Button
            onClick={() => setShowAddMenu(!showAddMenu)}
            size="sm"
            className="bg-gradient-to-r from-pink-500/20 to-purple-500/20 hover:from-pink-500/30 hover:to-purple-500/30 border border-pink-500/50 text-pink-400"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add FX
          </Button>

          {showAddMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 max-h-64 overflow-y-auto">
              {availableEffects.map((fx) => (
                <button
                  key={fx.id}
                  onClick={() => addEffect(fx.id)}
                  className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center justify-between"
                >
                  <span>{fx.name}</span>
                  <span className="text-xs text-slate-500">{fx.category}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Effects List */}
      <div className="space-y-2">
        {(track.effects || []).map((effect, index) => (
          <div
            key={effect.id}
            className="bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden"
          >
            {/* Effect Header */}
            <div className="flex items-center justify-between p-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-mono w-6">#{index + 1}</span>
                <span className="text-sm font-medium text-white">{effect.name}</span>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  onClick={() => toggleEffect(effect.id)}
                  size="sm"
                  variant="ghost"
                  className={`p-0 w-8 h-8 text-xs font-bold ${
                    effect.enabled
                      ? 'text-green-400 bg-green-500/10'
                      : 'text-slate-500'
                  }`}
                >
                  {effect.enabled ? 'ON' : 'OFF'}
                </Button>
                <Button
                  onClick={() => toggleExpand(effect.id)}
                  size="sm"
                  variant="ghost"
                  className="p-0 w-8 h-8 text-slate-400"
                >
                  {expandedFx.has(effect.id) ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
                <Button
                  onClick={() => removeEffect(effect.id)}
                  size="sm"
                  variant="ghost"
                  className="p-0 w-8 h-8 text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Effect Controls */}
            {expandedFx.has(effect.id) && (
              <div className="px-3 pb-3 border-t border-slate-700/50">
                {renderEffectControls(effect)}
              </div>
            )}
          </div>
        ))}

        {(!track.effects || track.effects.length === 0) && (
          <div className="text-center py-8 text-slate-500 text-sm">
            No effects added yet
          </div>
        )}
      </div>
    </div>
  );
};

export default EffectsChain;