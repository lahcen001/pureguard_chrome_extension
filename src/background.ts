// Background service worker for PureGuard Chrome Extension

interface TimerState {
  focusTimerActive: boolean;
  breakTimerActive: boolean;
  focusDuration: number; // in minutes
  breakDuration: number; // in minutes
  isUnlimitedMode: boolean;
  timerStartTime: number | null;
  blocklist: string[];
}

let state: TimerState = {
  focusTimerActive: false,
  breakTimerActive: false,
  focusDuration: 25,
  breakDuration: 5,
  isUnlimitedMode: false,
  timerStartTime: null,
  blocklist: []
};

// Keep service worker alive
let keepAliveInterval: number | null = null;

function startKeepAlive() {
  if (keepAliveInterval) return;
  keepAliveInterval = setInterval(() => {
    console.log('PureGuard service worker keep-alive');
  }, 25000);
}

function stopKeepAlive() {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
    keepAliveInterval = null;
  }
}

// Load saved state on startup with defensive programming
function initializeState() {
  try {
    chrome.storage.local.get(['timerState'], (result) => {
      try {
        if (chrome.runtime.lastError) {
          console.error('Storage error:', chrome.runtime.lastError);
          return;
        }
        
        // Defensive validation
        let savedState = null;
        if (result && typeof result === 'object') {
          savedState = result.timerState || null;
        }
        
        if (savedState && typeof savedState === 'object') {
          // Merge saved state with default state
          state = {
            focusTimerActive: savedState.focusTimerActive || false,
            breakTimerActive: savedState.breakTimerActive || false,
            focusDuration: savedState.focusDuration || 25,
            breakDuration: savedState.breakDuration || 5,
            isUnlimitedMode: savedState.isUnlimitedMode || false,
            timerStartTime: savedState.timerStartTime || null,
            blocklist: Array.isArray(savedState.blocklist) ? savedState.blocklist : []
          };
          
          updateBlockingRules();
          
          // Resume timer if it was running
          if (state.focusTimerActive && !state.isUnlimitedMode && state.timerStartTime) {
            const elapsed = Math.floor((Date.now() - state.timerStartTime) / 1000 / 60);
            const remaining = state.focusDuration - elapsed;
            
            if (remaining > 0) {
              chrome.alarms.create('focusTimer', { delayInMinutes: remaining });
              startKeepAlive();
            } else {
              startBreakTimer();
            }
          } else if (state.breakTimerActive && state.timerStartTime) {
            const elapsed = Math.floor((Date.now() - state.timerStartTime) / 1000 / 60);
            const remaining = state.breakDuration - elapsed;
            
            if (remaining > 0) {
              chrome.alarms.create('breakTimer', { delayInMinutes: remaining });
              startKeepAlive();
            } else {
              stopTimers();
            }
          } else if (state.focusTimerActive || state.breakTimerActive) {
            startKeepAlive();
          }
        }
      } catch (error) {
        console.error('Error in storage callback:', error);
      }
    });
  } catch (error) {
    console.error('Error initializing state:', error);
  }
}

// Initialize state
initializeState();

function saveState() {
  try {
    chrome.storage.local.set({ timerState: state }, () => {
      if (chrome.runtime.lastError) {
        console.error('Error saving state:', chrome.runtime.lastError);
      }
    });
  } catch (error) {
    console.error('Error in saveState:', error);
  }
}

function startFocusTimer() {
  state.focusTimerActive = true;
  state.breakTimerActive = false;
  state.timerStartTime = Date.now();
  
  saveState();
  
  if (!state.isUnlimitedMode) {
    chrome.alarms.create('focusTimer', { delayInMinutes: state.focusDuration });
  }
  
  startKeepAlive();
  updateBlockingRules();
  console.log('Focus timer started:', state.isUnlimitedMode ? 'Unlimited mode' : `${state.focusDuration} minutes`);
}

function startBreakTimer() {
  state.focusTimerActive = false;
  state.breakTimerActive = true;
  state.timerStartTime = Date.now();
  
  saveState();
  
  chrome.alarms.create('breakTimer', { delayInMinutes: state.breakDuration });
  startKeepAlive();
  updateBlockingRules();
  
  // Close blocked tabs and replace with blocked page when break starts
  closeBlockedTabs();
  
  console.log('Break timer started:', state.breakDuration, 'minutes');
}

function stopTimers() {
  state.focusTimerActive = false;
  state.breakTimerActive = false;
  state.timerStartTime = null;
  
  saveState();
  
  chrome.alarms.clearAll();
  stopKeepAlive();
  updateBlockingRules();
  
  console.log('Timers stopped');
}

function closeBlockedTabs() {
  if (state.blocklist.length === 0) return;
  
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      if (tab.url && isUrlBlocked(tab.url)) {
        if (tab.id) {
          chrome.tabs.update(tab.id, { url: chrome.runtime.getURL('blocked.html') });
        }
      }
    });
  });
}

function isUrlBlocked(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    
    return state.blocklist.some(domain => {
      const cleanDomain = domain.toLowerCase();
      return hostname === cleanDomain || hostname === `www.${cleanDomain}` || hostname.endsWith(`.${cleanDomain}`);
    });
  } catch {
    return false;
  }
}

function updateBlockingRules() {
  chrome.declarativeNetRequest.getDynamicRules((existingRules) => {
    const existingRuleIds = existingRules.map(rule => rule.id);
    
    if (state.focusTimerActive && state.blocklist.length > 0) {
      const rules: chrome.declarativeNetRequest.Rule[] = [];
      
      state.blocklist.forEach((domain, index) => {
        // Block www.domain.com
        rules.push({
          id: index * 2 + 1,
          priority: 1,
          action: {
            type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
            redirect: { extensionPath: '/blocked.html' }
          },
          condition: {
            urlFilter: `*://*.${domain}/*`,
            resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME]
          }
        });
        
        // Block domain.com
        rules.push({
          id: index * 2 + 2,
          priority: 1,
          action: {
            type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
            redirect: { extensionPath: '/blocked.html' }
          },
          condition: {
            urlFilter: `*://${domain}/*`,
            resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME]
          }
        });
      });
      
      chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: existingRuleIds,
        addRules: rules
      });
    } else {
      // Clear all blocking rules when timer is inactive
      chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: existingRuleIds
      });
    }
  });
}

function getTimeRemaining(): number | null {
  if (!state.timerStartTime) return null;
  if (state.isUnlimitedMode && state.focusTimerActive) return null;
  
  const elapsed = Math.floor((Date.now() - state.timerStartTime) / 1000);
  
  if (state.focusTimerActive) {
    const totalSeconds = state.focusDuration * 60;
    return Math.max(0, totalSeconds - elapsed);
  } else if (state.breakTimerActive) {
    const totalSeconds = state.breakDuration * 60;
    return Math.max(0, totalSeconds - elapsed);
  }
  
  return null;
}

// Handle alarms
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'focusTimer') {
    startBreakTimer();
  } else if (alarm.name === 'breakTimer') {
    stopTimers();
  }
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  console.log('Background received message:', request.type);
  
  try {
    // Ensure state is initialized
    if (!state) {
      console.error('State not initialized');
      sendResponse({ error: 'State not initialized' });
      return;
    }
    
    switch (request.type) {
      case 'getTimerStatus':
        const timeRemaining = getTimeRemaining();
        sendResponse({
          ...state,
          timeRemaining
        });
        break;
        
      case 'startFocus':
        if (request.focusDuration !== undefined) state.focusDuration = request.focusDuration;
        if (request.breakDuration !== undefined) state.breakDuration = request.breakDuration;
        if (request.isUnlimitedMode !== undefined) state.isUnlimitedMode = request.isUnlimitedMode;
        startFocusTimer();
        sendResponse({ success: true });
        break;
        
      case 'stopTimers':
        stopTimers();
        sendResponse({ success: true });
        break;
        
      case 'updateBlocklist':
        state.blocklist = request.blocklist || [];
        saveState();
        updateBlockingRules();
        sendResponse({ success: true });
        break;
        
      case 'updateTimerSettings':
        if (request.focusDuration !== undefined) state.focusDuration = request.focusDuration;
        if (request.breakDuration !== undefined) state.breakDuration = request.breakDuration;
        if (request.isUnlimitedMode !== undefined) state.isUnlimitedMode = request.isUnlimitedMode;
        saveState();
        sendResponse({ success: true });
        break;
        
      default:
        sendResponse({ error: 'Unknown message type' });
    }
  } catch (error) {
    console.error('Background script error:', error);
    sendResponse({ error: (error as Error).message });
  }
  
  return true; // Keep message channel open for async response
});
