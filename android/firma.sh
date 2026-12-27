#!/usr/bin/env bash
# Prepara il file di Converti da mandare al Play Store: ./firma.sh
# La prima volta crea la chiave in ~/alongale-chiave. La password la scegli tu e non viene salvata da nessuna parte.
set -euo pipefail
cd "$(dirname "$0")"
export JAVA_HOME="${JAVA_HOME:-$HOME/Android/jdk-21}" ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
key="$HOME/alongale-chiave/alongale.jks"; keytool="$JAVA_HOME/bin/keytool"
umask 077
if [ ! -f "$key" ]; then
  read -rsp 'Scegli una password per la chiave (almeno 6 caratteri): ' ALONGALE_PASSWORD; echo
  read -rsp 'Riscrivila: ' again; echo
  [ "$ALONGALE_PASSWORD" = "$again" ] || { echo 'Le due password sono diverse: riprova.'; exit 1; }
  export ALONGALE_PASSWORD; mkdir -p "$(dirname "$key")"
  "$keytool" -genkeypair -keystore "$key" -storetype PKCS12 -alias alongale -keyalg RSA -keysize 4096 -validity 10950 \
    -dname 'CN=alongale, C=IT' -storepass:env ALONGALE_PASSWORD
  echo "Chiave creata: $key. Fanne una copia, e salva la password nel tuo gestore di password."
else
  read -rsp 'Password della chiave: ' ALONGALE_PASSWORD; echo; export ALONGALE_PASSWORD
  "$keytool" -list -keystore "$key" -alias alongale -storepass:env ALONGALE_PASSWORD > /dev/null || { echo 'Password sbagliata.'; exit 1; }
fi
ALONGALE_KEY="$key" "$HOME/Android/gradle-9.9.4/bin/gradle" -q --no-daemon bundleRelease
cp app/build/outputs/bundle/release/app-release.aab "$HOME/alongale-chiave/converti.aab"
echo "Pronto: $HOME/alongale-chiave/converti.aab"
