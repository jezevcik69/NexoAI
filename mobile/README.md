# NexoAI Mobile

Mobilní aplikace pro iOS a Android postavená s Expo a React Native.

## Předpoklady

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Pro iOS: macOS s Xcode
- Pro Android: Android Studio

## Instalace

```bash
npm install
```

## Spuštění

### Development Mode

```bash
# Spustit Expo dev server
npm start

# Spustit na iOS simulátoru
npm run ios

# Spustit na Android emulátoru
npm run android
```

### Testování na fyzickém zařízení

1. Nainstalujte aplikaci **Expo Go** z App Store/Google Play
2. Spusťte `npm start`
3. Naskenujte QR kód v terminálu

**DŮLEŽITÉ:** Pro připojení k backend serveru na fyzickém zařízení:
1. Ujistěte se, že zařízení i počítač jsou na stejné Wi-Fi síti
2. V `app/index.tsx` změňte `API_URL` na IP adresu vašeho počítače
   ```typescript
   const API_URL = 'http://192.168.1.XXX:3001';
   ```

## Build produkční aplikace

### Android APK

```bash
eas build --platform android --profile preview
```

### iOS App

```bash
eas build --platform ios --profile preview
```

Viz [Expo dokumentace](https://docs.expo.dev/build/setup/) pro nastavení EAS Build.

## Funkce

- ✅ Výběr AI modelů (OpenAI, Groq)
- ✅ Správa API klíčů (uloženo lokálně)
- ✅ Chat interface
- ✅ Podpora iOS a Android
- ✅ Tmavý režim

## Struktura projektu

```
mobile/
├── app/
│   ├── _layout.tsx      # Root layout
│   └── index.tsx        # Main chat screen
├── assets/              # Images, fonts
├── app.json            # Expo config
└── package.json        # Dependencies
```
