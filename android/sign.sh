#!/usr/bin/env bash
# Builds the Converti file to upload to the Play Store: ./sign.sh
# The first run creates the key in ~/alongale-chiave. You choose the password, and it is never saved.
set -euo pipefail
cd "$(dirname "$0")"
export JAVA_HOME="${JAVA_HOME:-$HOME/Android/jdk-21}" ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
key="$HOME/alongale-chiave/alongale.jks"; keytool="$JAVA_HOME/bin/keytool"
umask 077
if [ ! -f "$key" ]; then
  read -rsp 'Choose a password for the key (at least 6 characters): ' ALONGALE_PASSWORD; echo
  read -rsp 'Type it again: ' again; echo
  [ "$ALONGALE_PASSWORD" = "$again" ] || { echo 'The two passwords are different: try again.'; exit 1; }
  export ALONGALE_PASSWORD; mkdir -p "$(dirname "$key")"
  "$keytool" -genkeypair -keystore "$key" -storetype PKCS12 -alias alongale -keyalg RSA -keysize 4096 -validity 10950 \
    -dname 'CN=alongale, C=IT' -storepass:env ALONGALE_PASSWORD
  echo "Key created: $key. Back it up, and save the password in your password manager."
else
  read -rsp 'Key password: ' ALONGALE_PASSWORD; echo; export ALONGALE_PASSWORD
  "$keytool" -list -keystore "$key" -alias alongale -storepass:env ALONGALE_PASSWORD > /dev/null || { echo 'Wrong password.'; exit 1; }
fi
ALONGALE_KEY="$key" "$HOME/Android/gradle-9.9.4/bin/gradle" -q --no-daemon bundleRelease
cp app/build/outputs/bundle/release/app-release.aab "$HOME/alongale-chiave/converti.aab"
echo "Ready: $HOME/alongale-chiave/converti.aab"
