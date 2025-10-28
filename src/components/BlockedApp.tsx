import React, { useState, useEffect } from 'react'
import { ShieldCheckIcon, ArrowLeftIcon, PlayIcon } from '@heroicons/react/24/solid'
import { SparklesIcon, HeartIcon } from '@heroicons/react/24/outline'
import MemoryGame from './MemoryGame'

interface TimerState {
  focusTimerActive: boolean;
  breakTimerActive: boolean;
  focusDuration: number;
  breakDuration: number;
  isUnlimitedMode: boolean;
  timeRemaining: number | null;
  blocklist: string[];
}

const BlockedApp: React.FC = () => {
  const [timerState, setTimerState] = useState<TimerState | null>(null);
  const [showGame, setShowGame] = useState(false);
  const [motivationalQuote, setMotivationalQuote] = useState('');

  const quotes = [
    "Focus is the key to success. You've got this! 🎯",
    "Every moment of focus brings you closer to your goals. ✨",
    "Distraction is the enemy of progress. Stay strong! 💪",
    "Your future self will thank you for staying focused today. 🌟",
    "Great things happen when you focus on what matters most. 🚀",
    "Focus is not about doing more, it's about doing what matters. 🎯",
    "The art of being wise is knowing what to overlook. 🧠",
    "Concentration is the secret of strength. 💎"
  ];

  useEffect(() => {
    // Get random motivational quote
    setMotivationalQuote(quotes[Math.floor(Math.random() * quotes.length)]);

    // Sync with background script
    const syncWithBackground = () => {
      chrome.runtime.sendMessage({ type: 'getTimerStatus' }, (response) => {
        if (chrome.runtime.lastError) {
          console.log('Sync error:', chrome.runtime.lastError.message);
          return;
        }
        if (response) {
          setTimerState(response);
        }
      });
    };

    syncWithBackground();
    const interval = setInterval(syncWithBackground, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number | null): string => {
    if (seconds === null) return '∞';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const goBack = () => {
    window.history.back();
  };

  const closeTab = () => {
    window.close();
  };

  if (!timerState) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const isBreakTime = timerState.breakTimerActive;
  const isFocusTime = timerState.focusTimerActive;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        {/* Main Card */}
        <div className="card p-8 text-center mb-6">
          {/* Icon and Title */}
          <div className="mb-6">
            <ShieldCheckIcon className="h-20 w-20 text-primary-600 mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Site Blocked</h1>
            <p className="text-xl text-gray-600">
              {isFocusTime ? "Stay focused! This site is blocked during your focus session." : 
               isBreakTime ? "Enjoy your break! This site is still blocked." :
               "This site is blocked by PureGuard."}
            </p>
          </div>

          {/* Timer Display */}
          {(isFocusTime || isBreakTime) && (
            <div className="mb-6">
              <div className={`text-6xl font-bold font-mono mb-2 ${
                isFocusTime ? 'text-primary-600' : 'text-success-600'
              }`}>
                {timerState.isUnlimitedMode && isFocusTime 
                  ? '∞' 
                  : formatTime(timerState.timeRemaining)
                }
              </div>
              <div className={`text-lg font-semibold ${
                isFocusTime ? 'text-primary-600' : 'text-success-600 animate-pulse-slow'
              }`}>
                {isFocusTime ? 'Focus Time Remaining' : 'Break Time Remaining'}
              </div>
            </div>
          )}

          {/* Motivational Quote */}
          <div className="mb-8 p-4 bg-gradient-to-r from-primary-50 to-indigo-50 rounded-lg border border-primary-200">
            <SparklesIcon className="h-6 w-6 text-primary-600 mx-auto mb-2" />
            <p className="text-lg text-primary-700 font-medium">{motivationalQuote}</p>
          </div>

          {/* Break Time Game */}
          {isBreakTime && (
            <div className="mb-6">
              <div className="flex items-center justify-center mb-4">
                <HeartIcon className="h-6 w-6 text-success-600 mr-2" />
                <h3 className="text-xl font-semibold text-success-700">Break Time Activity</h3>
              </div>
              
              {!showGame ? (
                <button
                  onClick={() => setShowGame(true)}
                  className="btn btn-primary mb-4"
                >
                  <PlayIcon className="h-4 w-4 mr-2" />
                  Play Memory Game
                </button>
              ) : (
                <div className="mb-4">
                  <MemoryGame onClose={() => setShowGame(false)} />
                </div>
              )}
              
              <p className="text-sm text-gray-600">
                Take a moment to relax and recharge your mind!
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={goBack}
              className="btn btn-primary"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Go Back
            </button>
            <button
              onClick={closeTab}
              className="btn btn-secondary"
            >
              Close Tab
            </button>
          </div>
        </div>

        {/* Stats Card */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
            Your Progress Today
          </h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-primary-50 rounded-lg">
              <div className="text-2xl font-bold text-primary-600">
                {timerState.blocklist.length}
              </div>
              <div className="text-sm text-gray-600">Sites Blocked</div>
            </div>
            <div className="p-3 bg-success-50 rounded-lg">
              <div className="text-2xl font-bold text-success-600">
                {isFocusTime ? '1' : '0'}
              </div>
              <div className="text-sm text-gray-600">Active Sessions</div>
            </div>
            <div className="p-3 bg-warning-50 rounded-lg">
              <div className="text-2xl font-bold text-warning-600">
                {timerState.focusDuration}m
              </div>
              <div className="text-sm text-gray-600">Focus Duration</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlockedApp;
