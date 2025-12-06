import React from 'react';
import { SimulationSettings } from '../types';
import { Sliders, RefreshCw } from 'lucide-react';

interface SettingsPanelProps {
  settings: SimulationSettings;
  onSettingsChange: (newSettings: SimulationSettings) => void;
  onReset: () => void;
  disabled: boolean;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSettingsChange, onReset, disabled }) => {
  
  const handleChange = (key: keyof SimulationSettings, value: number | string) => {
    onSettingsChange({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6 text-slate-800 border-b border-gray-100 pb-4">
        <Sliders className="w-5 h-5 text-indigo-600" />
        <h2 className="font-semibold text-lg">AI Persona Config</h2>
      </div>

      <div className="space-y-8 flex-1">
        {/* Empathy Slider */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm font-medium text-slate-700">Empathy Level</label>
            <span className={`text-sm font-bold ${settings.empathyLevel > 60 ? 'text-green-600' : 'text-orange-500'}`}>
              {settings.empathyLevel}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.empathyLevel}
            onChange={(e) => handleChange('empathyLevel', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            disabled={disabled}
          />
          <p className="text-xs text-gray-500 mt-1">
            Higher values make the AI more polite and understanding of your constraints, while still seeking the refund.
          </p>
        </div>

        {/* Strictness Slider */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm font-medium text-slate-700">Refund Strictness</label>
            <span className="text-sm font-bold text-red-600">{settings.strictnessLevel}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.strictnessLevel}
            onChange={(e) => handleChange('strictnessLevel', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
            disabled={disabled}
          />
          <p className="text-xs text-gray-500 mt-1">
            Determines how likely the AI is to accept a compromise. At 100%, it accepts nothing but a full refund.
          </p>
        </div>

        {/* Scenario Info */}
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Current Scenario</label>
          <p className="text-sm text-slate-800 font-medium">{settings.scenario}</p>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            Customer: {settings.customerName}
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100">
        <button
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-slate-700 rounded-lg transition-colors text-sm font-medium"
        >
          <RefreshCw size={16} />
          Reset Simulation
        </button>
      </div>
    </div>
  );
};