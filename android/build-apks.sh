#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
sdk=${ANDROID_SDK_ROOT:?Set ANDROID_SDK_ROOT}
tools="$sdk/build-tools/${BUILD_TOOLS_VERSION:-36.0.0}"
platform="$sdk/platforms/android-36/android.jar"
: "${LAMSA_KEYSTORE:?Set LAMSA_KEYSTORE}"
: "${LAMSA_STOREPASS:?Set LAMSA_STOREPASS}"
export LAMSA_STOREPASS
work=$(mktemp -d "${TMPDIR:-/tmp}/lamsa-build.XXXXXX")
trap 'rm -rf "$work"' EXIT
out="$root/android/dist"
mkdir -p "$out" "$work/classes" "$work/dex"

javac --release 8 -cp "$platform" -d "$work/classes" "$root/android/src/app/lamsa/MainActivity.java"
jar cf "$work/classes.jar" -C "$work/classes" .
java -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --min-api 24 --lib "$platform" --output "$work/dex" "$work/classes.jar"

for mode in store admin; do
    variant="$work/$mode"
    mkdir -p "$variant/res/values" "$variant/res/drawable" "$variant/assets/site"
    cp "$root/android/res/drawable/lamsa_icon.xml" "$variant/res/drawable/"
    cp -R "$root/assets" "$root/index.html" "$variant/assets/site/"
    printf "const APP_DISTRIBUTION = '%s';\n" "$mode" > "$variant/assets/site/assets/js/distribution.js"
    label='لمسة'
    package='app.lamsa'
    if [[ "$mode" == admin ]]; then label='إدارة لمسة'; package='app.lamsa.admin'; fi
    sed "s/package=\"app.lamsa\"/package=\"$package\"/" "$root/android/AndroidManifest.xml" > "$variant/AndroidManifest.xml"
    printf '<resources><string name="app_name">%s</string></resources>\n' "$label" > "$variant/res/values/strings.xml"
    "${AAPT2:-$tools/aapt2}" compile --dir "$variant/res" -o "$variant/resources.zip"
    "${AAPT2:-$tools/aapt2}" link -I "$platform" --manifest "$variant/AndroidManifest.xml" \
        --version-code "${VERSION_CODE:-1}" --version-name "${VERSION_NAME:-1.0}" \
        -A "$variant/assets" -o "$variant/base.apk" "$variant/resources.zip"
    jar uf "$variant/base.apk" -C "$work/dex" classes.dex
    java -jar "$tools/lib/apksigner.jar" sign --ks "$LAMSA_KEYSTORE" --ks-key-alias lamsa \
        --ks-pass env:LAMSA_STOREPASS --out "$out/lamsa-$mode.apk" "$variant/base.apk"
    java -jar "$tools/lib/apksigner.jar" verify --min-sdk-version 24 "$out/lamsa-$mode.apk"
done
