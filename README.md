# PureGuard - Chrome Extension

A modern focus timer and website blocker Chrome extension built with React, Tailwind CSS, and React Icons. PureGuard helps you stay focused by blocking distracting websites during customizable focus sessions.

## ✨ Features

- 🛡️ **Website Blocking** - Block distracting websites during focus sessions
- ⏱️ **Customizable Pomodoro Timer** - Set any focus duration you want
- ♾️ **Unlimited Mode** - Block sites indefinitely until manually stopped
- 🎮 **Break Time Mini-Game** - Memory game to help you relax during breaks
- 🚀 **Quick Block Social Media** - One-click blocking for popular social sites
- 🎨 **Modern UI** - Clean React interface with Tailwind CSS
- 📊 **Real-time Stats** - Track your focus sessions and blocked sites
- 🔄 **Persistent Storage** - Settings and blocklist saved automatically

## 🛠️ Technical Stack

- **React 18** - Modern UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **React Icons & Heroicons** - Professional icon library
- **Vite** - Fast build tool
- **Chrome Extensions API** - Manifest V3
- **chrome.declarativeNetRequest** - Website blocking
- **chrome.alarms** - Timer functionality
- **chrome.storage** - Persistent data

## 🚀 Build Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Chrome browser

### 1. Install Dependencies

```bash
npm install
```

### 2. Build for Production

```bash
npm run build
```

This creates a `dist/` folder with all the extension files ready for Chrome.

### 3. Development Mode (Optional)

For development with hot reload:

```bash
npm run dev
```

## 📦 Installation in Chrome

### Method 1: Load Unpacked Extension (Recommended)

1. **Build the extension** (see build instructions above)
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer mode** (toggle in top right corner)
4. **Click "Load unpacked"**
5. **Select the `dist` folder** from your project directory
6. **PureGuard should now appear** in your extensions list and toolbar

### Method 2: Create Extension Package

1. Build the extension: `npm run build`
2. Zip the `dist` folder contents
3. Upload to Chrome Web Store (for distribution)

## 🎯 How to Use

### Starting a Focus Session

1. **Click the PureGuard icon** in your Chrome toolbar
2. **Set your focus duration** (default: 25 minutes) or enable unlimited mode
3. **Add websites to block** using the input field or quick-block buttons
4. **Click "Start Focus"** to begin your session
5. **Stay focused!** Blocked sites will show a motivational page

### Managing Blocked Sites

- **Quick Block**: Use the social media buttons to instantly block popular sites
- **Custom Sites**: Add any website using the text input (e.g., "example.com")
- **Remove Sites**: Click the trash icon next to any blocked site to remove it

### Break Time Features

- **Automatic Breaks**: After focus time ends, break timer starts automatically
- **Memory Game**: Play a relaxing memory game during breaks
- **Motivational Messages**: Get encouraging quotes on blocked pages

### Timer Settings

- **Custom Duration**: Set any focus time (1-120 minutes) and break time (1-60 minutes)
- **Unlimited Mode**: Block sites indefinitely until manually stopped
- **Persistent Settings**: Your preferences are saved automatically

## 🎮 Break Time Mini-Game

During break periods, blocked pages offer a memory game featuring:
- **12-card memory matching game**
- **Relaxing emoji themes**
- **Move counter and reset functionality**
- **Completion celebration**
- **Minimalistic, non-distracting design**

## 🔧 Project Structure

```
pureguard/
├── src/
│   ├── components/
│   │   ├── PopupApp.tsx      # Main popup interface
│   │   ├── BlockedApp.tsx    # Blocked page interface
│   │   └── MemoryGame.tsx    # Break time mini-game
│   ├── background.ts         # Service worker
│   ├── popup.tsx            # Popup entry point
│   ├── blocked.tsx          # Blocked page entry point
│   └── index.css            # Global styles
├── popup.html               # Popup HTML template
├── blocked.html             # Blocked page HTML template
├── manifest.json            # Extension manifest
├── vite.config.ts           # Build configuration
├── tailwind.config.js       # Tailwind CSS config
└── package.json             # Dependencies
```

## 🔒 Permissions

PureGuard requires these Chrome permissions:
- **storage** - Save settings and blocklist
- **alarms** - Timer functionality
- **declarativeNetRequest** - Block websites
- **activeTab** - Access current tab info
- **tabs** - Manage blocked tabs
- **host_permissions** - Access all URLs for blocking

## 🎨 Customization

### Adding New Social Sites

Edit `src/components/PopupApp.tsx` and add to the `socialSites` array:

```typescript
{
  name: 'NewSite',
  domain: 'newsite.com',
  icon: FaIcon,
  color: 'text-blue-600'
}
```

### Modifying Break Games

Create new game components in `src/components/` and import them in `BlockedApp.tsx`.

### Styling Changes

- Edit `tailwind.config.js` for theme customization
- Modify `src/index.css` for global styles
- Update component classes for specific styling

## 🐛 Troubleshooting

### Extension Not Loading
- Ensure you selected the `dist` folder, not the project root
- Check that all files built successfully (`npm run build`)
- Verify Developer mode is enabled in Chrome

### Sites Not Blocking
- Make sure the timer is active (green "Focus Time" display)
- Check that the site is in your blocklist
- Try adding both "example.com" and "www.example.com"

### Timer Not Working
- Check Chrome's alarm permissions
- Ensure the extension has proper permissions
- Try restarting the extension

## 📝 Development

### Adding Features

1. **Background Logic**: Edit `src/background.ts`
2. **Popup UI**: Modify `src/components/PopupApp.tsx`
3. **Blocked Page**: Update `src/components/BlockedApp.tsx`
4. **Styling**: Use Tailwind classes or edit CSS files

### Testing

1. Build with `npm run build`
2. Reload extension in `chrome://extensions/`
3. Test functionality with different websites
4. Check console for any errors

## 📄 License

MIT License - feel free to use and modify as needed.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Stay focused and productive with PureGuard! 🛡️✨**
