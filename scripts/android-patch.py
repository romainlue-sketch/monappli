"""Ajoute au projet Android généré par Capacitor ce que Health Connect exige (permission de lecture des pas,
visibilité de l'appli Health Connect, écran de justification des permissions) et passe minSdk à 26."""
import re, sys, pathlib

man = pathlib.Path('android/app/src/main/AndroidManifest.xml')
s = man.read_text(encoding='utf-8')

if 'READ_STEPS' not in s:
    s = s.replace('<application', '<uses-permission android:name="android.permission.health.READ_STEPS" />\n    <queries>\n        <package android:name="com.google.android.apps.healthdata" />\n    </queries>\n\n    <application', 1)
    rationale = '''
            <intent-filter>
                <action android:name="androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE" />
            </intent-filter>
        </activity>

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
'''
    i = s.index('</activity>')
    s = s[:i] + rationale.lstrip('\n').rstrip('\n').replace('        </activity>', '        </activity>', 1) + s[i + len('</activity>'):]
    man.write_text(s, encoding='utf-8')

var = pathlib.Path('android/variables.gradle')
v = var.read_text(encoding='utf-8')
v2 = re.sub(r'minSdkVersion\s*=\s*\d+', 'minSdkVersion = 26', v)
var.write_text(v2, encoding='utf-8')
print('manifest et variables.gradle patchés')
