
import React from 'react';

interface SuggestionBoxProps {
  suggestion: string | null;
  isLoading: boolean;
  emotion: string | null;
}

const SuggestionBox: React.FC<SuggestionBoxProps> = ({ suggestion, isLoading, emotion }) => {
  return (
    <div className="bg-gray-800 rounded-lg p-4 shadow-lg h-full flex flex-col">
      <h2 className="text-lg font-bold text-green-400 mb-2 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        AI Suggestion
      </h2>
      <div className="flex-grow text-gray-300 min-h-[60px]">
        {isLoading && (
          <div className="flex items-center space-x-2 animate-pulse">
            <div className="w-4 h-4 bg-gray-600 rounded-full"></div>
            <div className="w-full h-4 bg-gray-600 rounded"></div>
          </div>
        )}
        {!isLoading && suggestion && (
            <p className="text-lg">"{suggestion}"</p>
        )}
        {!isLoading && !suggestion && emotion && (
            <p className="text-gray-400">Waiting for a new emotion to generate a suggestion...</p>
        )}
         {!isLoading && !suggestion && !emotion && (
            <p className="text-gray-400">Start the camera to begin analysis and receive suggestions.</p>
        )}
      </div>
    </div>
  );
};

export default SuggestionBox;
