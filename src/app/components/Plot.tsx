import { useState } from 'react';

interface PlotData {
  id: number;
  name: string;
  lineCount: number;
  stoppedLines: Set<number>;
  ghostLines: Set<number>;
}

interface PlotProps {
  plot: PlotData;
  onToggleLine: (plotId: number, lineNumber: number) => void;
  onUpdateLineCount: (plotId: number, newCount: number) => void;
  onReset: (plotId: number) => void;
  onToggleGhostLine: (plotId: number, physicalLineNumber: number) => void;
}

export function Plot({ plot, onToggleLine, onUpdateLineCount, onReset, onToggleGhostLine }: PlotProps) {
  const [isEditingGhosts, setIsEditingGhosts] = useState(false);
  
  // Calculate working lines count (excluding ghosts)
  const workingLinesCount = plot.lineCount - plot.ghostLines.size;
  const stoppedCount = Array.from(plot.stoppedLines).filter(line => !plot.ghostLines.has(line)).length;
  const runningCount = workingLinesCount - stoppedCount;

  // Create mapping from physical line to display line number
  const getDisplayLineNumber = (physicalLine: number): number => {
    let displayNumber = 0;
    for (let i = 1; i <= physicalLine; i++) {
      if (!plot.ghostLines.has(i)) {
        displayNumber++;
      }
    }
    return displayNumber;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      {/* Plot Header */}
      <div className="mb-4">
        <h2 className="text-blue-900 mb-3">{plot.name}</h2>
        
        {/* Line Count Input */}
        <div className="flex items-center gap-3 mb-3">
          <label className="text-gray-700">Lines:</label>
          <input
            type="number"
            min="1"
            max="50"
            value={plot.lineCount}
            onChange={(e) => onUpdateLineCount(plot.id, parseInt(e.target.value) || 30)}
            className="w-20 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Status Summary */}
        <div className="flex gap-4 text-sm mb-3">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-green-400 rounded-full"></span>
            <span className="text-gray-700">Running: {runningCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-red-500 rounded-full"></span>
            <span className="text-gray-700">Stopped: {stoppedCount}</span>
          </div>
          {plot.ghostLines.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-gray-500 rounded-full"></span>
              <span className="text-gray-700">Ghost: {plot.ghostLines.size}</span>
            </div>
          )}
        </div>

        {/* Edit Ghost Lines Button */}
        <button
          onClick={() => setIsEditingGhosts(!isEditingGhosts)}
          className={`w-full py-2 px-4 rounded-md transition-colors mb-2 ${
            isEditingGhosts 
              ? 'bg-purple-600 text-white' 
              : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
          }`}
        >
          {isEditingGhosts ? '✓ Done Editing Ghost Lines' : '👻 Manage Ghost Lines'}
        </button>
      </div>

      {/* Irrigation Lines */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3 p-4">
        {isEditingGhosts ? (
          // Edit Mode: Show all physical lines with ghost toggle
          Array.from({ length: plot.lineCount }, (_, i) => i + 1).map(physicalLine => {
            const isGhost = plot.ghostLines.has(physicalLine);
            return (
              <button
                key={physicalLine}
                onClick={() => onToggleGhostLine(plot.id, physicalLine)}
                className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all shadow-sm active:scale-95 min-h-[100px] ${
                  isGhost
                    ? 'bg-gray-400 border-gray-600'
                    : 'bg-blue-500 border-blue-600'
                }`}
              >
                <span className="text-white text-xs mb-1">Physical Line {physicalLine}</span>
                <span className="text-white font-bold text-sm">
                  {isGhost ? '👻 GHOST TAP' : '✓ Working'}
                </span>
                {!isGhost && (
                  <span className="text-white text-xs mt-1">
                    → Line {getDisplayLineNumber(physicalLine)}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          // Normal Mode: Show all lines including ghosts, with working lines renumbered
          Array.from({ length: plot.lineCount }, (_, i) => i + 1).map(physicalLine => {
            const isGhost = plot.ghostLines.has(physicalLine);
            
            if (isGhost) {
              // Show ghost tap
              return (
                <div
                  key={physicalLine}
                  className="flex flex-col items-center justify-center p-4 rounded-lg border-2 border-gray-500 bg-gray-300 min-h-[100px] opacity-60"
                >
                  <span className="text-gray-700 font-bold text-sm mb-1">👻</span>
                  <span className="text-gray-700 font-bold text-sm">GHOST TAP</span>
                  <span className="text-gray-600 text-xs mt-1">(Physical {physicalLine})</span>
                </div>
              );
            } else {
              // Show working line with renumbered display
              const isStopped = plot.stoppedLines.has(physicalLine);
              const displayLineNumber = getDisplayLineNumber(physicalLine);
              return (
                <button
                  key={physicalLine}
                  onClick={() => onToggleLine(plot.id, physicalLine)}
                  className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all shadow-sm active:scale-95 min-h-[100px] ${
                    isStopped
                      ? 'bg-red-500 border-red-600'
                      : 'bg-green-400 border-green-500'
                  }`}
                >
                  <span className="text-white font-bold text-lg mb-2">Line {displayLineNumber}</span>
                  <span className="text-white text-sm font-bold">
                    {isStopped ? 'STOPPED' : 'RUNNING'}
                  </span>
                </button>
              );
            }
          })
        )}
      </div>

      {/* Reset Plot Button */}
      <button
        onClick={() => onReset(plot.id)}
        className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 px-4 rounded-lg shadow transition-colors"
      >
        Reset {plot.name}
      </button>
    </div>
  );
}