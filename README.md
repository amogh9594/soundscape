# Soundscape

A location-aware social audio journal and interactive city-walk app. Voice notes ("Sound Blooms") are pinned to real coordinates; as you walk towards one, its audio fades in.

Built with Expo SDK 52 (React Native + TypeScript), Expo Router, Reanimated 3 and Supabase (PostGIS).

## Screens

| Screen | What it does |
| --- | --- |
| Proximity Radar Map | Dark radar canvas, 50/150/300 m rings, pulsing blooms, top glass pill with filters, mini-player + mic FAB |
| Active Story Sheet | Bottom drawer with sonar avatar, mood tags, 30s scrubber, auto-fade toggle, reactions |
| Record & Pin Studio | 30s recorder with live metering, preview, category + visibility, uploads and inserts the note |
| Audio Walks | Curated routes with glowing spline previews and "Begin Walk" |
| Sound Passport | Bento stats plus My Pins / Collected Echoes archive |

## Proximity auto-fade

`hooks/useProximityAudio.ts` measures the Haversine distance to every note on each location update:

- 25 m or further: silent
- 5 m: full volume
- in between: linear ramp, pushed to the `expo-av` sound object as it moves

Turn Auto-Walk off in the mini-player and only a manually tapped note plays.

### Testing without walking around

The **Simulate walk** slider at the bottom of the map drags your position along a 200 m demo line through the six seeded notes. Drag from left to right and you will hear the volume rise, peak and fall for each note. Tap the mode chip to switch back to live GPS.

## Run it

```bash
npm install
npx expo start          # Expo Go (demo mode, no backend needed)
npx expo run:android    # native build on a connected device
```

The app runs in **demo mode** out of the box: six seeded notes around FC Road, Pune, no network calls. Demo notes have no audio file, so the player runs a synthetic timeline — the proximity fade, UI and recording all behave normally, and anything you record yourself plays for real.

### Connect Supabase (optional)

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor (creates the table, PostGIS radius query, reaction RPC and the `soundscape-audio` bucket).
3. Copy `.env.example` to `.env` and fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
4. Restart Expo. `services/supabase.ts` switches from the local store to the real backend automatically.

## Project layout

```
app/            expo-router routes (index, studio, walks, passport)
components/     Glass, RadarCanvas, SoundBloom, MiniPlayer, StorySheet, ...
contexts/       LocationContext (GPS + simulated walk), NotesContext
hooks/          useProximityAudio.ts, useRecorder.ts
screens/        RadarMap, RecordStudio, Walks, Passport
services/       supabase.ts, notesApi.ts, mockData.ts
supabase/       schema.sql
```

## GitHub Actions: APK builds

Two workflows, both build a real APK with Gradle (no EAS account needed):

| Workflow | Trigger | Output |
| --- | --- | --- |
| `.github/workflows/android-debug.yml` | push to `main`, or manual | `soundscape-debug-apk` artifact (installable on any phone) |
| `.github/workflows/android-release.yml` | manual, or a `v*` tag | `soundscape-release-apk`, signed with your keystore |

Grab the APK from the run page under **Artifacts**.

### Release APK: one-time keystore setup

```bash
keytool -genkeypair -v -keystore release.keystore -alias soundscape \
  -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 release.keystore > keystore.b64
```

Then add these repository secrets (Settings -> Secrets and variables -> Actions):

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | contents of `keystore.b64` |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | `soundscape` |
| `ANDROID_KEY_PASSWORD` | key password |

Optionally add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` so CI builds point at your backend. Never commit the keystore or `.env`.

## Notes

- Map rendering is a custom `react-native-svg` radar rather than Google/Mapbox tiles, so the APK builds without any map API key.
- Android blur uses `expo-blur`'s Dimezis backend, with a translucent fallback tint.
- New Architecture is disabled in `app.json` for the widest device compatibility.
