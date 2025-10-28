import React, { useState, useEffect } from 'react'
import { PlayIcon, StopIcon, ClockIcon, ShieldCheckIcon } from '@heroicons/react/24/solid'
import { PlusIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { FaFacebook, FaInstagram, FaYoutube, FaTiktok, FaLinkedin, FaSnapchat, FaReddit, FaPinterest, FaDiscord, FaTwitch, FaWhatsapp } from 'react-icons/fa'
import { FaXTwitter, FaTelegram } from 'react-icons/fa6'

interface TimerState {
  focusTimerActive: boolean;
  breakTimerActive: boolean;
  focusDuration: number;
  breakDuration: number;
  isUnlimitedMode: boolean;
  timeRemaining: number | null;
  blocklist: string[];
}

const PopupApp: React.FC = () => {
  const [timerState, setTimerState] = useState<TimerState>({
    focusTimerActive: false,
    breakTimerActive: false,
    focusDuration: 25,
    breakDuration: 5,
    isUnlimitedMode: false,
    timeRemaining: null,
    blocklist: []
  });

  const [newSite, setNewSite] = useState('');
  const [customFocus, setCustomFocus] = useState(25);
  const [customBreak, setCustomBreak] = useState(5);
  const [showCustomTimer, setShowCustomTimer] = useState(false);
  const [isEditingSettings, setIsEditingSettings] = useState(false);

  // Sync with background script
  useEffect(() => {
    const syncWithBackground = () => {
      chrome.runtime.sendMessage({ type: 'getTimerStatus' }, (response) => {
        if (chrome.runtime.lastError) {
          console.log('Sync error:', chrome.runtime.lastError.message);
          return;
        }
        if (response) {
          console.log('Background response:', response); // Debug log
          setTimerState(response);
          // Only update custom values if user is not currently editing settings
          if (!isEditingSettings) {
            if (response.focusDuration !== customFocus) {
              setCustomFocus(response.focusDuration);
            }
            if (response.breakDuration !== customBreak) {
              setCustomBreak(response.breakDuration);
            }
          }
        }
      });
    };

    syncWithBackground();
    const interval = setInterval(syncWithBackground, 1000);
    return () => clearInterval(interval);
  }, [customFocus, customBreak]);

  const formatTime = (seconds: number | null): string => {
    if (seconds === null) return '∞';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startTimer = () => {
    console.log('Starting timer with:', { customFocus, customBreak, isUnlimitedMode: timerState.isUnlimitedMode }); // Debug log
    
    // Update timer settings first
    chrome.runtime.sendMessage({
      type: 'updateTimerSettings',
      focusDuration: customFocus,
      breakDuration: customBreak
    });
    
    // Then start the timer
    chrome.runtime.sendMessage({
      type: 'startFocus',
      focusDuration: customFocus,
      breakDuration: customBreak,
      isUnlimitedMode: timerState.isUnlimitedMode
    }, (response) => {
      console.log('Start timer response:', response); // Debug log
    });
  };

  const stopTimer = () => {
    chrome.runtime.sendMessage({ type: 'stopTimers' });
  };

  const setUnlimitedMode = () => {
    const newUnlimitedMode = !timerState.isUnlimitedMode;
    setTimerState(prev => ({ ...prev, isUnlimitedMode: newUnlimitedMode }));
    
    // Update the background script immediately
    chrome.runtime.sendMessage({
      type: 'updateTimerSettings',
      focusDuration: customFocus,
      breakDuration: customBreak,
      isUnlimitedMode: newUnlimitedMode
    });
  };

  const addSite = () => {
    if (!newSite.trim()) return;
    
    const domain = newSite.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '');
    
    if (!domain.includes('.')) {
      alert('Please enter a valid domain (e.g., example.com)');
      return;
    }

    if (timerState.blocklist.includes(domain)) {
      alert('This site is already blocked');
      return;
    }

    const updatedBlocklist = [...timerState.blocklist, domain];
    setTimerState(prev => ({ ...prev, blocklist: updatedBlocklist }));
    
    chrome.runtime.sendMessage({
      type: 'updateBlocklist',
      blocklist: updatedBlocklist
    });
    
    setNewSite('');
  };

  const removeSite = (domain: string) => {
    const updatedBlocklist = timerState.blocklist.filter(site => site !== domain);
    setTimerState(prev => ({ ...prev, blocklist: updatedBlocklist }));
    
    chrome.runtime.sendMessage({
      type: 'updateBlocklist',
      blocklist: updatedBlocklist
    });
  };

  const toggleSocialSite = (domain: string) => {
    if (timerState.blocklist.includes(domain)) {
      removeSite(domain);
    } else {
      const updatedBlocklist = [...timerState.blocklist, domain];
      setTimerState(prev => ({ ...prev, blocklist: updatedBlocklist }));
      
      chrome.runtime.sendMessage({
        type: 'updateBlocklist',
        blocklist: updatedBlocklist
      });
    }
  };

  const updateTimerSettings = () => {
    console.log('Updating timer settings:', { customFocus, customBreak }); // Debug log
    
    // Update local state immediately
    setTimerState(prev => ({
      ...prev,
      focusDuration: customFocus,
      breakDuration: customBreak
    }));
    
    // Update background script
    chrome.runtime.sendMessage({
      type: 'updateTimerSettings',
      focusDuration: customFocus,
      breakDuration: customBreak
    }, (response) => {
      console.log('Settings update response:', response); // Debug log
    });
    setShowCustomTimer(false);
  };

  const isTimerRunning = timerState.focusTimerActive || timerState.breakTimerActive;
  const currentMode = timerState.focusTimerActive ? 'focus' : 'break';

  const socialSites = [
    { name: 'Facebook', domain: 'facebook.com', icon: FaFacebook, color: 'text-blue-600' },
    { name: 'Instagram', domain: 'instagram.com', icon: FaInstagram, color: 'text-pink-600' },
    { name: 'X', domain: 'x.com', icon: FaXTwitter, color: 'text-gray-800' },
    { name: 'YouTube', domain: 'youtube.com', icon: FaYoutube, color: 'text-red-600' },
    { name: 'TikTok', domain: 'tiktok.com', icon: FaTiktok, color: 'text-gray-800' },
    { name: 'LinkedIn', domain: 'linkedin.com', icon: FaLinkedin, color: 'text-blue-700' },
    { name: 'Snapchat', domain: 'snapchat.com', icon: FaSnapchat, color: 'text-yellow-400' },
    { name: 'Reddit', domain: 'reddit.com', icon: FaReddit, color: 'text-orange-600' },
    { name: 'Pinterest', domain: 'pinterest.com', icon: FaPinterest, color: 'text-red-500' },
    { name: 'Discord', domain: 'discord.com', icon: FaDiscord, color: 'text-indigo-600' },
    { name: 'Twitch', domain: 'twitch.tv', icon: FaTwitch, color: 'text-purple-600' },
    { name: 'WhatsApp', domain: 'web.whatsapp.com', icon: FaWhatsapp, color: 'text-green-500' },
    { name: 'Telegram', domain: 'web.telegram.org', icon: FaTelegram, color: 'text-blue-500' },
  ];

  return (
    <div className="w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      {/* Header */}
      <div className="flex items-center justify-center mb-6">
        <ShieldCheckIcon className="h-8 w-8 text-primary-600 mr-2" />
        <h1 className="text-2xl font-bold text-gray-800">PureGuard</h1>
      </div>

      {/* Timer Section */}
      <div className="card p-6 mb-6 text-center">
        <div className={`timer-display mb-4 ${currentMode === 'focus' ? 'focus-mode' : 'break-mode'}`}>
          {timerState.isUnlimitedMode && timerState.focusTimerActive 
            ? '∞' 
            : formatTime(timerState.timeRemaining || (!isTimerRunning ? customFocus * 60 : (currentMode === 'focus' ? customFocus * 60 : customBreak * 60)))
          }
        </div>
        
        <div className={`text-lg font-semibold mb-6 ${currentMode === 'focus' ? 'text-primary-600' : 'text-success-600'}`}>
          {isTimerRunning ? (
            <span className={currentMode === 'break' ? 'animate-pulse-slow' : ''}>
              {currentMode === 'focus' ? 'Focus Time' : 'Break Time'}
            </span>
          ) : (
            'Ready to Focus'
          )}
        </div>

        <div className="flex justify-center space-x-3 mb-4">
          {!isTimerRunning ? (
            <button onClick={startTimer} className="btn btn-primary">
              <PlayIcon className="h-4 w-4 mr-2" />
              Start Focus
            </button>
          ) : (
            <button onClick={stopTimer} className="btn btn-danger">
              <StopIcon className="h-4 w-4 mr-2" />
              Stop Timer
            </button>
          )}
          
          <button 
            onClick={() => setShowCustomTimer(!showCustomTimer)}
            className="btn btn-secondary"
          >
            <ClockIcon className="h-4 w-4 mr-2" />
            Settings
          </button>
        </div>

        <div className="flex justify-center items-center space-x-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={timerState.isUnlimitedMode}
              onChange={setUnlimitedMode}
              className="mr-2 rounded"
            />
            <span className="text-sm text-gray-600">Unlimited Time</span>
          </label>
        </div>
      </div>

      {/* Custom Timer Settings */}
      {showCustomTimer && (
        <div className="card p-4 mb-6 animate-slide-up">
          <h3 className="text-lg font-semibold mb-4">Timer Settings</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Focus (minutes)
              </label>
              <input
                type="number"
                value={customFocus}
                onFocus={() => setIsEditingSettings(true)}
                onBlur={() => setIsEditingSettings(false)}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '') {
                    setCustomFocus(1);
                    return;
                  }
                  const numValue = parseInt(value);
                  if (!isNaN(numValue) && numValue >= 1 && numValue <= 120) {
                    setCustomFocus(numValue);
                  }
                }}
                className="input"
                min="1"
                max="120"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Break (minutes)
              </label>
              <input
                type="number"
                value={customBreak}
                onFocus={() => setIsEditingSettings(true)}
                onBlur={() => setIsEditingSettings(false)}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '') {
                    setCustomBreak(1);
                    return;
                  }
                  const numValue = parseInt(value);
                  if (!isNaN(numValue) && numValue >= 1 && numValue <= 60) {
                    setCustomBreak(numValue);
                  }
                }}
                className="input"
                min="1"
                max="60"
              />
            </div>
          </div>
          <div className="flex space-x-2">
            <button onClick={updateTimerSettings} className="btn btn-primary flex-1">
              Save Settings
            </button>
            <button onClick={() => setShowCustomTimer(false)} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Quick Add Social Sites */}
      <div className="card p-4 mb-6">
        <h3 className="text-lg font-semibold mb-3">Quick Block Social Media</h3>
        <div className="grid grid-cols-3 gap-2">
          {socialSites.map((site) => {
            const Icon = site.icon;
            const isBlocked = timerState.blocklist.includes(site.domain);
            return (
              <button
                key={site.domain}
                onClick={() => toggleSocialSite(site.domain)}
                className={`flex items-center p-2 rounded-lg border transition-all ${
                  isBlocked 
                    ? 'bg-red-50 border-red-200 text-red-700' 
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className={`h-4 w-4 mr-2 ${site.color}`} />
                <span className="text-sm">{site.name}</span>
                {isBlocked && <XMarkIcon className="h-4 w-4 ml-auto text-red-500" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Custom Site */}
      <div className="card p-4 mb-6">
        <h3 className="text-lg font-semibold mb-3">Add Website to Block</h3>
        <div className="flex space-x-2">
          <input
            type="text"
            value={newSite}
            onChange={(e) => setNewSite(e.target.value)}
            placeholder="example.com"
            className="input flex-1"
            onKeyPress={(e) => e.key === 'Enter' && addSite()}
          />
          <button onClick={addSite} className="btn btn-primary">
            <PlusIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Blocked Sites List */}
      {timerState.blocklist.length > 0 && (
        <div className="card p-4">
          <h3 className="text-lg font-semibold mb-3">
            Blocked Sites ({timerState.blocklist.length})
          </h3>
          <div className="max-h-32 overflow-y-auto space-y-2">
            {timerState.blocklist.map((site) => (
              <div key={site} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-700">{site}</span>
                <button
                  onClick={() => removeSite(site)}
                  className="text-red-500 hover:text-red-700 p-1"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PopupApp;
