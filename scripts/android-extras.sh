#!/usr/bin/env bash
# Alerts while Tanza is in the background: notification permission, a small "keep running" service,
# and the white status-bar icon used by Tanza's alerts. Run after "npx cap add android".
set -e
M=android/app/src/main/AndroidManifest.xml
sed -i 's#<uses-permission android:name="android.permission.INTERNET" />#<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />\n    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />\n    <uses-permission android:name="android.permission.WAKE_LOCK" />\n    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />#' "$M"
sed -i 's#</application>#    <receiver android:name="io.capawesome.capacitorjs.plugins.foregroundservice.NotificationActionBroadcastReceiver" />\n        <service android:name="io.capawesome.capacitorjs.plugins.foregroundservice.AndroidForegroundService" android:foregroundServiceType="specialUse" android:exported="false">\n            <property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="Keeps the shop app connected so the owner and workers get alerts for new sales, chat messages and calls." />\n        </service>\n    </application>#' "$M"
# background check plugin: its JavaScript engine is a local .aar, which a library module may not bundle.
# Compile the plugin against it and put the .aar into the app itself instead.
BR=node_modules/@capacitor/background-runner/android/build.gradle
if [ -f "$BR" ]; then
  sed -i "s#implementation files('src/main/libs/android-js-engine-release.aar')#compileOnly files('src/main/libs/android-js-engine-release.aar')#" "$BR"
  grep -q "android-js-engine-release.aar" android/app/build.gradle || sed -i "0,/^dependencies {/s##dependencies {\n    implementation files('../../node_modules/@capacitor/background-runner/android/src/main/libs/android-js-engine-release.aar')#" android/app/build.gradle
  echo "Background check plugin set up"
fi
# tapping a background-check alert opens Tanza
sed -i '0,/<intent-filter>/s#<intent-filter>#<intent-filter>\n                <action android:name=".NOTIFICATION_CLICKED" />\n                <category android:name="android.intent.category.DEFAULT" />\n            </intent-filter>\n            <intent-filter>#' "$M"
D=android/app/src/main/res/drawable
mkdir -p "$D"
cat > "$D/ic_stat_tanza.xml" <<'XML'
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
  <path android:fillColor="#FFFFFFFF" android:pathData="M7,7V6a5,5 0 0,1 10,0v1h3l-1,14H5L4,7H7zM9,7h6V6a3,3 0 0,0 -6,0V7zM8.5,11.5h7v2h-2.5v5h-2v-5H8.5V11.5z"/>
</vector>
XML
grep -c "AndroidForegroundService" "$M" >/dev/null && echo "Android alerts set up"

# Instant push alerts (Firebase Cloud Messaging). Only when resources/google-services.json is in the repo:
# the file goes into the Android app, and push.json tells the app it may turn push on.
WEB="${1:-www}"
if [ -s resources/google-services.json ]; then
  cp resources/google-services.json android/app/google-services.json
  printf '%s' '{"on":true}' > "$WEB/push.json"
  sed -i 's#</application>#    <meta-data android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@drawable/ic_stat_tanza" />\n        <meta-data android:name="com.google.firebase.messaging.default_notification_color" android:resource="@android:color/holo_orange_dark" />\n        <meta-data android:name="com.google.firebase.messaging.default_notification_channel_id" android:value="tanza-sound" />\n    </application>#' "$M"
  # Chat alerts with a Reply box: the phone builds chat notifications itself (TzMsgService) and sends the
  # typed reply in the background (TzReplyReceiver), without opening Tanza.
  JD=android/app/src/main/java/com/tanza/reply
  mkdir -p "$JD" && cp android-src/com/tanza/reply/*.java "$JD/"
  grep -q 'xmlns:tools' "$M" || sed -i 's#<manifest xmlns:android="http://schemas.android.com/apk/res/android"#<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools"#' "$M"
  sed -i 's#</application>#    <service android:name="com.capacitorjs.plugins.pushnotifications.MessagingService" tools:node="remove" />\n        <service android:name="com.tanza.reply.TzMsgService" android:exported="false">\n            <intent-filter>\n                <action android:name="com.google.firebase.MESSAGING_EVENT" />\n            </intent-filter>\n        </service>\n        <receiver android:name="com.tanza.reply.TzReplyReceiver" android:exported="false" />\n    </application>#' "$M"
  grep -q "firebase-messaging" android/app/build.gradle || sed -i "0,/^dependencies {/s##dependencies {\n    implementation 'com.google.firebase:firebase-messaging:25.0.1'#" android/app/build.gradle
  echo "Push alerts set up (with Reply in chat alerts)"
else
  rm -f "$WEB/push.json"
  echo "No resources/google-services.json yet: push alerts are off in this build"
fi

# Phone fit: a big "font size" in the phone's settings made Android enlarge every word in the app,
# so cards and tables ran off the screen. Keep the app's text at its designed size,
# so every screen fits the phone.
# Look: before the first page is drawn, the empty screen has the page colour of the chosen theme.
# The colour is read from the page when the person leaves the app, and used at the next start.
MA=$(find android/app/src/main/java -name MainActivity.java | head -1)
if [ -n "$MA" ] && ! grep -q setTextZoom "$MA"; then
  python3 - "$MA" <<'PY'
import re,sys
p=sys.argv[1];s=open(p).read()
add='''
    @Override
    public void onStart() {
        super.onStart();
        try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception e) { }
        try {
            String c = getSharedPreferences("tanza-look", MODE_PRIVATE).getString("page", "");
            if (c.length() == 7) getBridge().getWebView().setBackgroundColor(android.graphics.Color.parseColor(c));
        } catch (Exception e) { }
    }

    @Override
    public void onPause() {
        try {
            getBridge().getWebView().evaluateJavascript("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()", v -> {
                String c = v == null ? "" : v.replace("\\"", "");
                if (c.matches("#[0-9a-fA-F]{6}")) getSharedPreferences("tanza-look", MODE_PRIVATE).edit().putString("page", c).apply();
            });
        } catch (Exception e) { }
        super.onPause();
    }
}
'''
i=s.rstrip().rfind('}')
s=s[:i].rstrip()+'\n'+add
open(p,'w').write(s)
PY
  if grep -q setTextZoom "$MA"; then echo "Text zoom fixed at 100% and start colour set in $MA"; else echo "Could not set text zoom"; fi
fi

# See-through window: with See-through on in Appearance, the phone's own screen shows behind Tanza (TzGlass, Android 11 and newer).
if [ -n "$MA" ] && ! grep -q TzGlass "$MA"; then
  JG=android/app/src/main/java/com/tanza/glass
  mkdir -p "$JG" && cp android-src/com/tanza/glass/*.java "$JG/"
  sed -i '0,/super\.onCreate(/s##if (android.os.Build.VERSION.SDK_INT >= 30) registerPlugin(com.tanza.glass.TzGlass.class);\n        super.onCreate(#' "$MA"
  if grep -q TzGlass "$MA"; then echo "See-through window set up"; else echo "Could not set up the see-through window"; exit 1; fi
fi

# See-through window: with See-through on in Appearance, the phone's own screen shows behind Tanza (TzGlass, Android 11 and newer).
if [ -n "$MA" ] && ! grep -q TzGlass "$MA"; then
  JG=android/app/src/main/java/com/tanza/glass
  mkdir -p "$JG" && cp android-src/com/tanza/glass/*.java "$JG/"
  sed -i '0,/super\.onCreate(/s##if (android.os.Build.VERSION.SDK_INT >= 30) registerPlugin(com.tanza.glass.TzGlass.class);\n        super.onCreate(#' "$MA"
  if grep -q TzGlass "$MA"; then echo "See-through window set up"; else echo "Could not set up the see-through window"; exit 1; fi
fi
