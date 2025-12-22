# Trade Pro Mobile App

Native iOS and Android app built with Expo for Trade Pro market research platform.

## Features

- Native iOS and Android experience
- Offline support with secure storage
- Haptic feedback for better UX
- Share and copy functionality
- Native camera and photo library access
- Secure storage for API keys and preferences

## Setup

1. Install dependencies:
```bash
cd mobile
npm install
# or
pnpm install
```

2. Configure API URL:
Create a `.env` file:
```
EXPO_PUBLIC_API_URL=http://localhost:8000/api
```

For production, use your deployed backend URL.

3. Start the development server:
```bash
npm start
# or
pnpm start
```

4. Run on device:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your physical device

## Building for Production

### iOS
```bash
eas build --platform ios
```

### Android
```bash
eas build --platform android
```

## Native Features

- **Haptic Feedback**: Provides tactile feedback for user actions
- **Secure Storage**: Uses Expo SecureStore for sensitive data
- **Clipboard**: Copy research results to clipboard
- **Sharing**: Share research reports via native share sheet
- **Camera/Photos**: Access device camera and photo library (for future card scanning features)

## Project Structure

```
mobile/
├── app/
│   ├── _layout.tsx    # Root layout with navigation
│   ├── index.tsx       # Home screen
│   └── chat.tsx       # Chat/research screen
├── assets/            # Images and icons
├── app.json           # Expo configuration
└── package.json       # Dependencies
```

## Environment Variables

- `EXPO_PUBLIC_API_URL`: Backend API URL (default: http://localhost:8000/api)

## Notes

- The app uses the same backend API as the web version
- All research functionality is handled by the backend
- Native features enhance the mobile experience but core logic remains server-side

