# SkinLoop (MVP)

A mobile app that lets you take a selfie, log your skincare routine, and view
mock cosmetic appearance observations. **Cosmetic observations only. Not medical
advice.**

This is the first frontend-only MVP: camera → routine → mock report. No backend,
AI, auth, or payments.

## Tech

- Expo (SDK 52) + React Native + TypeScript
- React Navigation (native stack)
- expo-camera, expo-image-picker
- Runs in Expo Go

## Screens

1. **Welcome** – app name, value prop, disclaimer, "Start Skin Scan".
2. **Camera** – front-camera live view with circular face guide, capture button,
   and "Upload" from gallery.
3. **Routine** – image preview, routine checkboxes, free-text notes, "Generate
   Cosmetic Report".
4. **Report** – image preview, mock metrics (Surface Redness, Texture Evenness,
   Hydration Appearance), summary, disclaimer, "Scan Again".

## Run it

From the `SkinLoop/` folder:

```bash
cd SkinLoop
npm install
npx expo start
```

Then scan the QR code with the **Expo Go** app on your phone (iOS App Store /
Google Play). Make sure the phone and computer are on the same Wi-Fi. If they
are not, run `npx expo start --tunnel`.

If you hit a dependency version mismatch warning, run:

```bash
npx expo install --fix
```
