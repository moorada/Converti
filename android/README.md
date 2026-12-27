# App Android di Converti

L'app apre https://converti.alongale.com a schermo intero (Trusted Web Activity). Quando aggiorni il sito si aggiorna anche l'app: una nuova versione sul Play Store serve solo se cambi questa cartella.

## Provarla

```bash
gradle assembleDebug
```

L'app di prova è `app/build/outputs/apk/debug/app-debug.apk`. Finché il sito non è collegato (punto 3) in alto si vede la barra con l'indirizzo.

## Pubblicarla

1. **Pubblica il sito** con la versione nuova: l'app mostra quello che è online.
2. **Crea il file firmato** con `./firma.sh`. La prima volta crea la chiave in `~/alongale-chiave` con una password scelta da te: conserva una copia di entrambe, servono per ogni aggiornamento. Il file da caricare in Play Console è `~/alongale-chiave/converti.aab`.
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
