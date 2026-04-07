
import React from 'react';
import { HistoryItem } from '../types';

interface HistoryLogProps {
  history: HistoryItem[];
}

const HistoryLog: React.FC<HistoryLogProps> = ({ history }) => {
  return (
    <div className="bg-gray-800 rounded-lg p-4 shadow-lg h-full max-h-[300px] overflow-y-auto">
      <h2 className="text-lg font-bold text-green-400 mb-3 sticky top-0 bg-gray-800 pb-2">
        Session History
      </h2>
      {history.length === 0 ? (
        <p className="text-gray-400">No detections in this session yet.</p>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <div key={item.id} className="text-sm border-l-2 border-green-400 pl-3">
              <p className="font-semibold">
                Detected: <span className="text-green-300">{item.emotion}</span>
                 in <span className="text-blue-300">{item.context}</span>
                 {item.subContext && <span className="text-gray-400 text-xs block sm:inline sm:ml-2">({item.subContext})</span>}
              </p>
              <p className="text-gray-300 mt-1">
                <span className="font-bold">Suggestion:</span> "{item.suggestion}"
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {item.timestamp.toLocaleTimeString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryLog;
