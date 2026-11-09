# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Preserve JavascriptInterface methods for WebView bridge (window.Android)
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

-keep class com.novyra.app.MainActivity {
    public *;
}

-keep class com.novyra.app.BankNotificationService {
    public *;
}

-keep class com.novyra.app.NOVYRAWidget {
    public *;
}

-keepattributes *Annotation*
-keepattributes JavascriptInterface

