# Mobile & PWA Setup Guide

This document outlines the mobile optimizations, PWA setup, and Expo mobile app implementation for Trade Pro.

## ✅ Completed Changes

### 1. Logo Update
- Changed from "Trade™" to "Trade" with a "Pro" badge in the header navigation
- Badge styled with premium appearance (small uppercase text with border)
- Only header nav updated, copy text remains unchanged

### 2. PWA (Progressive Web App) Support

#### Manifest File
- Created `/web/public/manifest.json` with PWA configuration
- Configured app name, icons, theme colors, and display mode
- Added shortcuts for quick access to research features

#### Service Worker
- Created `/web/public/sw.js` for offline support and caching
- Implements cache-first strategy for better performance
- Automatically registers in production mode

#### Layout Updates
- Added PWA metadata to `layout.tsx`
- Configured viewport for mobile devices
- Added Apple Web App meta tags for iOS
- Service worker auto-registration component

### 3. Mobile Responsiveness

#### Layout Improvements
- **Chat Interface**: Made fully responsive with mobile-first approach
  - Single column layout on mobile
  - Responsive padding and spacing
  - Safe area insets for notched devices
  
- **Header**: 
  - Responsive padding (px-3 on mobile, px-6 on desktop)
  - Smaller logo text on mobile
  - Compact button spacing

- **Main Chat Area**:
  - Full width on mobile
  - Responsive column layout (flex-col on mobile, flex-row on desktop)
  - Research panel hidden on mobile when not active

- **Conversation Starters**:
  - Full width cards on mobile (w-full)
  - Two columns on larger screens (sm:w-1/2)
  - Better touch targets

#### CSS Enhancements
- Added safe area CSS variables for iOS/Android notches
- Mobile-specific optimizations:
  - Prevented text size adjustment on iOS
  - Minimum touch target sizes (44px)
  - Better scrolling behavior

### 4. Expo Mobile App

#### Project Structure
```
mobile/
├── app/
│   ├── _layout.tsx    # Root navigation layout
│   ├── index.tsx       # Home screen with quick starters
│   └── chat.tsx        # Chat/research interface
├── assets/             # App icons and splash screens
├── app.json            # Expo configuration
├── package.json        # Dependencies
└── tsconfig.json       # TypeScript config
```

#### Features Implemented

**Native iOS/Android Features:**
- ✅ Haptic feedback for user interactions
- ✅ Secure storage (Expo SecureStore) for sensitive data
- ✅ Clipboard integration for copying results
- ✅ Native sharing via share sheet
- ✅ Camera and photo library permissions (ready for future card scanning)
- ✅ Safe area handling for notched devices
- ✅ Keyboard-aware scrolling

**UI/UX:**
- ✅ Native navigation with Expo Router
- ✅ Premium minimalist design matching web app
- ✅ Real-time streaming chat interface
- ✅ Loading states and error handling
- ✅ Copy and share actions on messages

**Backend Integration:**
- ✅ Connects to same backend API as web app
- ✅ Streaming response support
- ✅ Thread management
- ✅ All research features available

## Setup Instructions

### Web PWA

The PWA is automatically enabled. To test:

1. Build the production version:
```bash
cd web
pnpm build
pnpm start
```

2. Open in Chrome/Edge and look for "Install" prompt
3. On iOS Safari: Share → Add to Home Screen

### Mobile App (Expo)

1. **Install Dependencies:**
```bash
cd mobile
npm install
# or
pnpm install
```

2. **Configure API URL:**
Create `.env` file:
```bash
EXPO_PUBLIC_API_URL=http://your-backend-url/api
```

For local development:
- iOS Simulator: `http://localhost:8000/api`
- Android Emulator: `http://10.0.2.2:8000/api`
- Physical Device: `http://YOUR_COMPUTER_IP:8000/api`

3. **Start Development:**
```bash
npm start
# or
pnpm start
```

4. **Run on Device:**
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on physical device

5. **Build for Production:**
```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure
eas build:configure

# Build
eas build --platform ios
eas build --platform android
```

## Mobile App Features

### Home Screen (`app/index.tsx`)
- Welcome message
- Quick start conversation starters
- Premium minimalist design
- Navigation to chat

### Chat Screen (`app/chat.tsx`)
- Real-time streaming chat
- Message history
- Copy and share actions
- Loading states
- Error handling
- Keyboard-aware interface
- Haptic feedback

## Native Features Usage

### Haptic Feedback
```typescript
import * as Haptics from 'expo-haptics';

// Light impact for button presses
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

// Success notification
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
```

### Secure Storage
```typescript
import * as SecureStore from 'expo-secure-store';

// Store API key
await SecureStore.setItemAsync('api_key', 'your-key');

// Retrieve
const apiKey = await SecureStore.getItemAsync('api_key');
```

### Clipboard
```typescript
import * as Clipboard from 'expo-clipboard';

// Copy text
await Clipboard.setStringAsync('text to copy');
```

### Sharing
```typescript
import * as Sharing from 'expo-sharing';

if (await Sharing.isAvailableAsync()) {
  await Sharing.shareAsync({
    message: 'Share this research',
  });
}
```

## Mobile-Specific Considerations

### API URL Configuration
- **iOS Simulator**: Uses `localhost` directly
- **Android Emulator**: Uses `10.0.2.2` (special IP for host machine)
- **Physical Devices**: Requires your computer's local IP address

To find your IP:
```bash
# macOS/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```

### Network Security
For Android, you may need to configure network security:
- Add `android:usesCleartextTraffic="true"` in `app.json` for HTTP (development only)
- Use HTTPS in production

### Icon Assets
Place the following in `mobile/assets/`:
- `icon.png` (1024x1024)
- `splash.png` (1242x2436 for iOS)
- `adaptive-icon.png` (1024x1024 for Android)

## Testing

### Web PWA
1. Build production version
2. Test install prompt
3. Test offline functionality
4. Test on iOS Safari (Add to Home Screen)

### Mobile App
1. Test on iOS simulator
2. Test on Android emulator
3. Test on physical devices
4. Test haptic feedback
5. Test sharing functionality
6. Test with backend API

## Next Steps

### Recommended Enhancements
1. **Card Scanning**: Use camera to scan trading cards
2. **Push Notifications**: Notify when research completes
3. **Offline Mode**: Cache recent research for offline viewing
4. **Biometric Auth**: Face ID/Touch ID for secure access
5. **Widget Support**: iOS/Android home screen widgets
6. **Deep Linking**: Open specific research from notifications

### Icon Generation
Generate app icons using:
- [Expo Icon Generator](https://docs.expo.dev/guides/app-icons/)
- Or use tools like [AppIcon.co](https://www.appicon.co/)

## Troubleshooting

### PWA Not Installing
- Ensure HTTPS in production
- Check manifest.json is accessible
- Verify service worker registration

### Mobile App Can't Connect
- Check API URL configuration
- Verify backend is running
- Check network permissions
- For physical devices, ensure same network

### Build Errors
- Clear Expo cache: `expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check Expo SDK version compatibility

