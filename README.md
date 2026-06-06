# What's on TV - Mobile App

A cross-platform React Native (Expo) mobile application that identifies TV shows and movies by capturing audio or visual content from your television.

## Features

- **Audio Identification**: Record 8 seconds of audio and identify the TV show or movie using audio fingerprinting
- **Visual Identification**: Capture the TV screen to identify content using visual recognition
- **Results Display**: View detailed information including poster, title, description, and match confidence
- **History**: Browse past identifications stored locally on your device
- **Dark Mode**: Modern dark theme UI for comfortable viewing

## Tech Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Navigation**: React Navigation (native-stack + bottom-tabs)
- **Camera**: expo-camera
- **Audio**: expo-av
- **Storage**: @react-native-async-storage/async-storage

## Project Structure

```
src/
├── components/        # Reusable UI components
├── navigation/        # App navigation configuration
├── screens/           # App screens (Capture, History, Result)
├── services/          # API and storage services
├── theme/             # Colors, typography, spacing
└── types/             # TypeScript type definitions
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npx expo start
   ```

3. Run on device/simulator:
   - iOS: `npx expo start --ios`
   - Android: `npx expo start --android`

## Environment Variables

Create a `.env` file in the project root (copy from `.env.example`):

```bash
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
```

The app uses `EXPO_PUBLIC_API_URL` to connect to the backend API for content identification. Default is `http://localhost:3000/api/v1`.

## Required Permissions

- **Camera**: For visual identification by capturing TV screen
- **Microphone**: For audio identification by recording TV audio

## Backend API Endpoints

The app expects the following backend endpoints:

- `POST /api/v1/identify/audio` - Identify content from audio recording
- `POST /api/v1/identify/visual` - Identify content from image capture

See the backend service in `/home/team/shared/whats-on-tv-backend/` for API implementation details.