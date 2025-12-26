import { useState, useEffect } from 'react';
import { Plot } from './components/Plot';
import { projectId, publicAnonKey } from '../../utils/supabase/info';

interface PlotData {
  id: number;
  name: string;
  lineCount: number;
  stoppedLines: Set<number>;
  ghostLines: Set<number>;
}

// API base URL
const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-a468a1f4`;

export default function App() {
  const [plots, setPlots] = useState<PlotData[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Load data from Supabase on mount
  useEffect(() => {
    loadData();
  }, []);

  // Save to Supabase whenever plots change
  useEffect(() => {
    if (plots.length > 0 && !loading) {
      saveData();
    }
  }, [plots, loading]);

  const loadData = async () => {
    try {
      const response = await fetch(`${API_URL}/irrigation-data`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to load data');
      }

      const data = await response.json();
      const plotsWithSets = data.map((plot: any) => ({
        ...plot,
        stoppedLines: new Set(plot.stoppedLines || []),
        ghostLines: new Set(plot.ghostLines || [])
      }));
      setPlots(plotsWithSets);
    } catch (error) {
      console.error('Error loading irrigation data:', error);
      // Initialize with default data if load fails
      initializePlots();
    } finally {
      setLoading(false);
    }
  };

  const saveData = async () => {
    setSyncing(true);
    try {
      const dataToSave = plots.map(plot => ({
        ...plot,
        stoppedLines: Array.from(plot.stoppedLines),
        ghostLines: Array.from(plot.ghostLines)
      }));

      const response = await fetch(`${API_URL}/irrigation-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify(dataToSave)
      });

      if (!response.ok) {
        throw new Error('Failed to save data');
      }
    } catch (error) {
      console.error('Error saving irrigation data:', error);
    } finally {
      setSyncing(false);
    }
  };

  const initializePlots = () => {
    setPlots([
      { id: 1, name: 'Plot 1', lineCount: 30, stoppedLines: new Set(), ghostLines: new Set() },
      { id: 2, name: 'Plot 2', lineCount: 30, stoppedLines: new Set(), ghostLines: new Set() },
      { id: 3, name: 'Plot 3', lineCount: 30, stoppedLines: new Set(), ghostLines: new Set() },
      { id: 4, name: 'Plot 4', lineCount: 30, stoppedLines: new Set(), ghostLines: new Set() }
    ]);
  };

  const toggleLine = (plotId: number, lineNumber: number) => {
    setPlots(prevPlots => prevPlots.map(plot => {
      if (plot.id === plotId) {
        const newStoppedLines = new Set(plot.stoppedLines);
        if (newStoppedLines.has(lineNumber)) {
          newStoppedLines.delete(lineNumber);
        } else {
          newStoppedLines.add(lineNumber);
        }
        return { ...plot, stoppedLines: newStoppedLines };
      }
      return plot;
    }));
  };

  const updateLineCount = (plotId: number, newCount: number) => {
    if (newCount >= 1 && newCount <= 50) {
      setPlots(prevPlots => prevPlots.map(plot => {
        if (plot.id === plotId) {
          const newStoppedLines = new Set(
            Array.from(plot.stoppedLines).filter(line => line <= newCount)
          );
          const newGhostLines = new Set(
            Array.from(plot.ghostLines).filter(line => line <= newCount)
          );
          return { ...plot, lineCount: newCount, stoppedLines: newStoppedLines, ghostLines: newGhostLines };
        }
        return plot;
      }));
    }
  };

  const toggleGhostLine = (plotId: number, physicalLineNumber: number) => {
    setPlots(prevPlots => prevPlots.map(plot => {
      if (plot.id === plotId) {
        const newGhostLines = new Set(plot.ghostLines);
        if (newGhostLines.has(physicalLineNumber)) {
          newGhostLines.delete(physicalLineNumber);
        } else {
          newGhostLines.add(physicalLineNumber);
          // Remove from stopped lines if it was marked as stopped
          const newStoppedLines = new Set(plot.stoppedLines);
          newStoppedLines.delete(physicalLineNumber);
          return { ...plot, ghostLines: newGhostLines, stoppedLines: newStoppedLines };
        }
        return { ...plot, ghostLines: newGhostLines };
      }
      return plot;
    }));
  };

  const resetPlot = (plotId: number) => {
    setPlots(prevPlots => prevPlots.map(plot => {
      if (plot.id === plotId) {
        return { ...plot, stoppedLines: new Set() };
      }
      return plot;
    }));
  };

  const resetAllPlots = () => {
    if (window.confirm('Reset all plots? This will mark all lines as running.')) {
      setPlots(prevPlots => prevPlots.map(plot => ({
        ...plot,
        stoppedLines: new Set()
      })));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4 pb-24">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-green-800 mb-2">🌾 Irrigation Line Tracker</h1>
          <p className="text-green-700">Track water flow across your sugarcane plots</p>
        </div>

        {/* Plots Grid */}
        <div className="grid grid-cols-1 gap-4 mb-6">
          {plots.map(plot => (
            <Plot
              key={plot.id}
              plot={plot}
              onToggleLine={toggleLine}
              onUpdateLineCount={updateLineCount}
              onReset={resetPlot}
              onToggleGhostLine={toggleGhostLine}
            />
          ))}
        </div>

        {/* Reset All Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-lg">
          <div className="max-w-4xl mx-auto">
            <button
              onClick={resetAllPlots}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-4 px-6 rounded-lg shadow-lg transition-colors"
            >
              Reset Entire Farm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}