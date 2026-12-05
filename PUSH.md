# How to push this project to GitHub

The code is complete and type-checked (`npx tsc --noEmit` passes). If the
GitHub app used by your assistant cannot write to the repository, push it
yourself from this folder:

```bash
# 1. Create an empty repo on github.com named "soundscape" (no README), or reuse yours
# 2. From this folder:
git init -b main
git add .
git commit -m "Soundscape: location-aware social audio journal"
git remote add origin https://github.com/amogh9594/soundscape.git
git push -u origin main --force
```

`--force` is only needed when the remote already has an unrelated commit
(for example an auto-generated README).

## After the push

1. Open the repository -> **Actions** tab -> "Build Debug APK" runs on its own.
2. When it finishes, open the run and download the **soundscape-debug-apk** artifact.
3. Transfer that `.apk` to an Android phone and install it (allow "install from unknown sources").

## Signed release APK (optional)

Create a keystore once:

```bash
keytool -genkeypair -v -keystore release.keystore -alias soundscape \
  -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 release.keystore > keystore.b64
```

Add repository secrets (Settings -> Secrets and variables -> Actions):

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | contents of `keystore.b64` |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | `soundscape` |
| `ANDROID_KEY_PASSWORD` | key password |

Then run the **Build Signed Release APK** workflow (Actions -> Run workflow).

## Local development

```bash
npm install
npx expo start        # demo mode, no backend needed
```
