
import React, { useState, useCallback, useEffect, useRef } from 'react';
import CameraFeed from './components/CameraFeed';
import SuggestionBox from './components/SuggestionBox';
import HistoryLog from './components/HistoryLog';
import { Emotion, AppContext, Detection, HistoryItem } from './types';
import { getEmpatheticSuggestion } from './services/geminiService';

const SUGGESTION_THROTTLE_MS = 10000; // 10 seconds to prevent rate-limiting

const SUB_CONTEXT_OPTIONS: Record<AppContext, string[]> = {
  [AppContext.WorkMeeting]: ["Performance Review", "Brainstorming Session", "Daily Standup", "Conflict Resolution", "Presentation"],
  [AppContext.FamilyDinner]: ["Casual Meal", "Serious Discussion", "Celebration", "Holiday Gathering", "Meeting Partner's Parents"],
  [AppContext.CustomerInteraction]: ["Sales Call", "Support Issue", "Complaint Resolution", "Relationship Building", "Product Demo"],
  [AppContext.SocialGathering]: ["Party", "Networking Event", "Date", "Reunion", "Casual Hangout"],
  [AppContext.CasualConversation]: ["With Friend", "With Acquaintance", "With Stranger", "Small Talk"],
  [AppContext.Negotiation]: ["High-stakes", "Friendly/Collaborative", "Salary Negotiation", "Contract Dispute", "Purchase Bargaining"],
};

const App: React.FC = () => {
  const [isAnalysisOn, setIsAnalysisOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [currentDetection, setCurrentDetection] = useState<Detection | null>(null);
  const [currentContext, setCurrentContext] = useState<AppContext>(AppContext.CasualConversation);
  const [currentSubContext, setCurrentSubContext] = useState<string>(SUB_CONTEXT_OPTIONS[AppContext.CasualConversation][0]);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [isLoadingSuggestion, setIsLoadingSuggestion] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  const lastProcessedEmotionId = useRef<number | null>(null);
  const lastSuggestionRequestTime = useRef<number>(0);

  const handleToggleAnalysis = () => {
    setIsAnalysisOn(prevIsOn => {
        const newIsOn = !prevIsOn;
        if (!newIsOn) {
            setCurrentDetection(null);
            setSuggestion(null);
        }
        return newIsOn;
    });
  };

  const handleSwitchCamera = () => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  };
  
  const handleDetectionChange = useCallback((detection: Detection | null) => {
    setCurrentDetection(detection);
  }, []);

  const handleContextChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newContext = e.target.value as AppContext;
    setCurrentContext(newContext);
    // Default to first sub-option when context changes
    setCurrentSubContext(SUB_CONTEXT_OPTIONS[newContext][0]);
  };

  useEffect(() => {
    const now = Date.now();
    if (
      currentDetection && 
      currentDetection.id !== lastProcessedEmotionId.current &&
      now - lastSuggestionRequestTime.current > SUGGESTION_THROTTLE_MS
    ) {
        lastProcessedEmotionId.current = currentDetection.id;
        lastSuggestionRequestTime.current = now;
        setIsLoadingSuggestion(true);
        setSuggestion(null);
        
        getEmpatheticSuggestion(currentDetection.emotion, currentContext, currentSubContext).then(newSuggestion => {
            setSuggestion(newSuggestion);
            setIsLoadingSuggestion(false);
            const newHistoryItem: HistoryItem = {
                id: Date.now(),
                emotion: currentDetection.emotion,
                context: currentContext,
                subContext: currentSubContext,
                suggestion: newSuggestion,
                timestamp: new Date(),
            };
            setHistory(prev => [newHistoryItem, ...prev]);
        });
    }
  }, [currentDetection, currentContext, currentSubContext]);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6">
          <h1 className="text-4xl font-bold text-green-400">MoodLens</h1>
          <p className="text-gray-400 mt-1">Real-time emotion analysis with empathetic AI suggestions.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gray-800 rounded-lg p-4 shadow-lg flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                  <button
                    onClick={handleToggleAnalysis}
                    className={`px-4 py-2 rounded-md font-semibold transition-all duration-200 ${
                      isAnalysisOn ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                    }`}
                  >
                    {isAnalysisOn ? 'Stop Analysis' : 'Start Analysis'}
                  </button>
                  <button
                    onClick={handleSwitchCamera}
                    disabled={!isAnalysisOn}
                    className="px-4 py-2 rounded-md font-semibold bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                  >
                    Switch Camera
                  </button>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <label htmlFor="context" className="text-sm text-gray-400 whitespace-nowrap">Context:</label>
                    <select
                      id="context"
                      value={currentContext}
                      onChange={handleContextChange}
                      className="bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-400 w-full sm:w-auto"
                    >
                      {Object.values(AppContext).map(ctx => <option key={ctx} value={ctx}>{ctx}</option>)}
                    </select>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                   <label htmlFor="subContext" className="text-sm text-gray-400 whitespace-nowrap">Scenario:</label>
                   <select
                      id="subContext"
                      value={currentSubContext}
                      onChange={(e) => setCurrentSubContext(e.target.value)}
                      className="bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-400 w-full sm:w-auto"
                    >
                      {SUB_CONTEXT_OPTIONS[currentContext].map(sub => <option key={sub} value={sub}>{sub}</option>)}
                    </select>
                </div>
              </div>
            </div>

            <CameraFeed isCameraOn={isAnalysisOn} onDetectionChange={handleDetectionChange} facingMode={facingMode} />
          </div>

          <div className="lg:col-span-1 space-y-6">
            <SuggestionBox suggestion={suggestion} isLoading={isLoadingSuggestion} emotion={currentDetection?.emotion ?? null} />
            <HistoryLog history={history} />
          </div>
        </main>
        
        <footer className="text-center text-gray-500 mt-8 text-sm">
            <p>Video is processed locally in your browser and is not sent to any server.</p>
            <p>&copy; {new Date().getFullYear()} MoodLens. All Rights Reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
