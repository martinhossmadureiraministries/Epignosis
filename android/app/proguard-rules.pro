# Capacitor Bridge & Plugins (auto-discovery e bridges JS)
-keep class com.getcapacitor.** { *; }
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod public *;
    @com.getcapacitor.CapacitorPlugin <init>*;
}
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keepclasseswithmembernames class * {
    native <methods>;
}

# Capacitor Community SQLite / TTS / KeepAwake & Capawesome
-keep class community.capacitor.** { *; }
-keep class com.getcapacitor.community.** { *; }
-keep class com.capawesome.** { *; }

# WebView JS interfaces
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Stack traces legíveis em relatórios locais
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
