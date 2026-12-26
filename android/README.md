# App Android di Converti

L'app apre https://converti.alongale.com a schermo intero (Trusted Web Activity). Quando aggiorni il sito si aggiorna anche l'app: una nuova versione sul Play Store serve solo se cambi questa cartella.

## Provarla

```bash
gradle assembleDebug
```

L'app di prova è `app/build/outputs/apk/debug/app-debug.apk`. Finché il sito non è collegato (punto 3) in alto si vede la barra con l'indirizzo.

## Pubblicarla

1. **Pubblica il sito** con la versione nuova: l'app mostra quello che è online.
2. **Crea la chiave di firma** e conservane una copia: serve per ogni aggiornamento.

   ```bash
   keytool -genkeypair -v -keystore converti.jks -alias converti -keyalg RSA -keysize 2048 -validity 10000
   ```

   Poi crea `android/keystore.properties` (Git lo ignora, come la chiave):

   ```
   storeFile=converti.jks
   storePassword=...
   keyAlias=converti
   keyPassword=...
   ```

   `gradle bundleRelease` crea `app/build/outputs/bundle/release/app-release.aab`, il file da caricare in Play Console.
3. **Collega app e sito.** In Play Console, nella sezione sulla firma dell'app, copia l'impronta SHA-256 della chiave di firma **dell'app** (quella di Google, non quella di caricamento). Crea nel sito `.well-known/assetlinks.json` e pubblicalo:

   ```json
   [{
     "relation": ["delegate_permission/common.handle_all_urls"],
     "target": { "namespace": "android_app", "package_name": "com.alongale.converti", "sha256_cert_fingerprints": ["IMPRONTA"] }
   }]
   ```
4. **Compila la scheda** con i testi e le immagini della cartella `store`. Indirizzo della privacy: https://converti.alongale.com/privacy.html

`com.alongale.converti` non si può più cambiare dopo la prima pubblicazione.

Nell'app i pulsanti per le donazioni sono nascosti: Google Play limita i pagamenti esterni.
