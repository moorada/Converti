# Converti for Android

The app opens https://converti.alongale.com full screen (Trusted Web Activity). Updating the site updates the app too: a new Play Store version is only needed when this folder changes.

## Try it

```bash
gradle assembleDebug
```

The test app is `app/build/outputs/apk/debug/app-debug.apk`. It shows the address bar, because the site only trusts the app signed by Google Play.

## Publish it

1. **Publish the site** first: the app shows whatever is online.
2. **Raise `versionCode`** in `app/build.gradle` for every new upload.
3. **Create the signed file** with `./sign.sh`. The first run creates the key in `~/alongale-chiave` with a password you choose. Back up both: every update needs them. Upload `~/alongale-chiave/converti.aab` to Play Console.
4. **Update the store listing** with the texts and images in `../store`. Privacy policy: https://converti.alongale.com/privacy

`../.well-known/assetlinks.json` links the site to the app. It holds the SHA-256 fingerprint of the **app signing** key managed by Google, not of the upload key.

The package name `com.alongale.converti` cannot change after the first release.

Donation buttons are hidden in the app because Google Play restricts external payments. Swear words are left out of its word lists (`../js/app-words.js`).
