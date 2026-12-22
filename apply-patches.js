const fs = require('fs');
const path = require('path');

function updateFile(filePath, transformFn) {
  const fullPath = path.resolve(filePath);
  const content = fs.readFileSync(fullPath, 'utf8');
  const updated = transformFn(content);
  fs.writeFileSync(fullPath, updated, 'utf8');
  console.log('Patched:', filePath);
}

// 1. android/variables.gradle -> minSdk 26, compileSdk/targetSdk 35
updateFile('android/variables.gradle', (txt) => {
  return txt
    .replace(/minSdkVersion\s*=\s*\d+/, 'minSdkVersion = 26')
    .replace(/compileSdkVersion\s*=\s*\d+/, 'compileSdkVersion = 35')
    .replace(/targetSdkVersion\s*=\s*\d+/, 'targetSdkVersion = 35');
});

// 2. android/build.gradle -> Kotlin Gradle plugin
updateFile('android/build.gradle', (txt) => {
  if (!txt.includes('kotlin-gradle-plugin')) {
    txt = txt.replace(
      /dependencies\s*\{/,
      "dependencies {\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:1.9.24'"
    );
  }
  return txt;
});

// 3. android/app/build.gradle -> kotlin-android, jvmTarget 17, Health Connect + Coroutines
updateFile('android/app/build.gradle', (txt) => {
  if (!txt.includes("apply plugin: 'kotlin-android'")) {
    txt = txt.replace(
      "apply plugin: 'com.android.application'",
      "apply plugin: 'com.android.application'\napply plugin: 'kotlin-android'"
    );
  }
  if (!txt.includes('kotlinOptions')) {
    txt = txt.replace(
      /android\s*\{/,
      "android {\n    kotlinOptions {\n        jvmTarget = '17'\n    }"
    );
  }
  if (!txt.includes('androidx.health.connect:connect-client')) {
    txt = txt.replace(
      /dependencies\s*\{/,
      `dependencies {
    implementation "androidx.health.connect:connect-client:1.1.0-rc01"
    implementation "org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1"`
    );
  }
  return txt;
});

// 4. android/app/src/main/AndroidManifest.xml -> CAMERA, READ_STEPS, queries, intent-filter, activity-alias
updateFile('android/app/src/main/AndroidManifest.xml', (txt) => {
  const perms = `
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-permission android:name="android.permission.health.READ_STEPS" />

    <queries>
        <package android:name="com.google.android.apps.healthdata" />
    </queries>
`;
  if (!txt.includes('android.permission.health.READ_STEPS')) {
    txt = txt.replace('</manifest>', perms + '\n</manifest>');
  }

  const hcIntentFilter = `
            <intent-filter>
                <action android:name="androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE" />
            </intent-filter>
`;
  if (!txt.includes('ACTION_SHOW_PERMISSIONS_RATIONALE')) {
    txt = txt.replace('</activity>', hcIntentFilter + '        </activity>');
  }

  const activityAlias = `
        <activity-alias
            android:name="ViewPermissionUsageActivity"
            android:exported="true"
            android:targetActivity=".MainActivity"
            android:permission="android.permission.START_VIEW_PERMISSION_USAGE">
            <intent-filter>
                <action android:name="android.intent.action.VIEW_PERMISSION_USAGE" />
                <category android:name="android.intent.category.HEALTH_PERMISSIONS" />
            </intent-filter>
        </activity-alias>
`;
  if (!txt.includes('ViewPermissionUsageActivity')) {
    txt = txt.replace('</activity>', '</activity>' + activityAlias);
  }

  return txt;
});

// 5. Copy HealthConnectStepsPlugin.kt and MainActivity.java
const pkgDir = path.resolve('android/app/src/main/java/com/baris/bossavi');
fs.mkdirSync(pkgDir, { recursive: true });
fs.copyFileSync(
  path.resolve('native-patch/HealthConnectStepsPlugin.kt'),
  path.join(pkgDir, 'HealthConnectStepsPlugin.kt')
);
fs.copyFileSync(
  path.resolve('native-patch/MainActivity.java'),
  path.join(pkgDir, 'MainActivity.java')
);
console.log('Copied native Health Connect plugin and MainActivity.');
