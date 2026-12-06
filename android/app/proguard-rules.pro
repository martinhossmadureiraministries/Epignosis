# Capacitor Bridge & Plugins (auto-discovery e bridges JS)
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keepclassmembers class * {
    @com.getcapacitor.annotation.PluginMethod public *;
}
-keepclasseswithmembernames class * {
    native <methods>;
}

# Capacitor Community SQLite / TTS / KeepAwake & Capawesome
-keep class community.capacitor.** { *; }
-keep class com.getcapacitor.community.** { *; }
-keep class com.capawesome.** { *; }
-dontwarn com.getcapacitor.community.**

# SQLCipher (usado internamente por @capacitor-community/sqlite)
-keep class net.sqlcipher.** { *; }
-dontwarn net.sqlcipher.**

# Google Tink / AndroidX Security Crypto (anotações compile-time ausentes em runtime)
-keep class com.google.crypto.tink.** { *; }
-dontwarn com.google.crypto.tink.**
-dontwarn com.google.errorprone.annotations.**
-dontwarn javax.annotation.**

# WebView JS interfaces
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Stack traces legíveis em relatórios locais
-keepattributes SourceFile,LineNumberTable,*Annotation*
-renamesourcefileattribute SourceFile
