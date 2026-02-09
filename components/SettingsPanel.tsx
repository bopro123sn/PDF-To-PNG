
import React from 'react';
import { ConversionSettings, ImageFormat, DpiOption } from '../types';

interface SettingsPanelProps {
  settings: ConversionSettings;
  onSettingsChange: (newSettings: Partial<ConversionSettings>) => void;
  dpiOptions: DpiOption[];
  isConverting: boolean;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onSettingsChange,
  dpiOptions,
  isConverting,
}) => {
  const isHighDpi = settings.dpi >= 600;

  return (
    <div className="bg-gray-800/50 rounded-xl shadow-2xl p-6 border border-gray-700">
      <h2 className="text-xl font-bold text-white mb-4">2. Configure Settings</h2>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Output Format
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onSettingsChange({ format: ImageFormat.PNG })}
              disabled={isConverting}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 ${
                settings.format === ImageFormat.PNG
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              PNG
            </button>
            <button
              onClick={() => onSettingsChange({ format: ImageFormat.JPEG })}
              disabled={isConverting}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 ${
                settings.format === ImageFormat.JPEG
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              JPG
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="dpi-input" className="block text-sm font-medium text-gray-300 mb-2">
            Resolution (DPI)
          </label>
          <input
            id="dpi-input"
            type="number"
            step="10"
            min="10"
            max="1200"
            value={settings.dpi}
            onChange={(e) => onSettingsChange({ dpi: parseInt(e.target.value, 10) || 72 })}
            disabled={isConverting}
            className={`w-full bg-gray-700 text-white border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 ${isHighDpi ? 'border-amber-500/50' : ''}`}
          />
          {isHighDpi && (
            <p className="mt-1 text-[10px] text-amber-400 font-medium">
              ⚠️ High DPI may cause slow processing or memory errors on some devices.
            </p>
          )}
          <div className="grid grid-cols-4 gap-2 mt-2">
            {dpiOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onSettingsChange({ dpi: option.value })}
                disabled={isConverting}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 ${
                  settings.dpi === option.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                title={option.label}
              >
                {option.value}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-700 pt-6">
           <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.resize}
              onChange={(e) => onSettingsChange({ resize: e.target.checked })}
              disabled={isConverting}
              className="h-5 w-5 rounded bg-gray-700 border-gray-600 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-gray-800"
            />
            <span className="text-sm font-medium text-gray-300">Resize Image</span>
          </label>
          {settings.resize && (
            <div className="mt-4 space-y-2 animate-fade-in">
              <label
                htmlFor="max-dimension-input"
                className="block text-sm font-medium text-gray-300"
              >
                Max Dimension (pixels)
              </label>
              <input
                id="max-dimension-input"
                type="number"
                step="50"
                min="50"
                value={settings.maxDimension}
                onChange={(e) => onSettingsChange({ maxDimension: parseInt(e.target.value, 10) || 100 })}
                disabled={isConverting}
                className="w-full bg-gray-700 text-white border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
              <p className="text-xs text-gray-400">
                The longest side will be scaled down to this size.
              </p>
            </div>
          )}
        </div>

        {settings.format === ImageFormat.JPEG && (
          <div className="border-t border-gray-700 pt-6">
            <label
              htmlFor="quality-slider"
              className="flex justify-between items-center text-sm font-medium text-gray-300 mb-2"
            >
              <span>JPG Quality</span>
              <span className="font-semibold text-indigo-400 bg-gray-700 px-2 py-1 rounded-md">{`${Math.round(settings.quality * 100)}%`}</span>
            </label>
            <input
              id="quality-slider"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={settings.quality}
              onChange={(e) => onSettingsChange({ quality: parseFloat(e.target.value) })}
              disabled={isConverting}
              className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPanel;
