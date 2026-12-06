# ============================================================================
# Capacitor 8 Bridge & Plugins — regras oficiais (R8 full mode lê anotações por reflexão)
# SEM `-keep @interface`, o R8 full mode otimiza `PluginHandle` para anotação null!
# ============================================================================
-keep @interface com.getcapacitor.annotation.** { *; }
-keep @interface com.getcapacitor.PluginMethod { *; }
-keep @interface com.getcapacitor.NativePlugin { *; }

-keep class com.getcapacitor.** { *; }
-keep public class * extends com.getcapacitor.Plugin { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * { *; }
-keepclassmembers class * extends com.getcapacitor.Plugin {
    @com.getcapacitor.annotation.PluginMethod public <methods>;
    @com.getcapacitor.annotation.ActivityCallback <methods>;
    @com.getcapacitor.annotation.PermissionCallback <methods>;
}
-keepclasseswithmembernames class * {
    native <methods>;
}

# Pacotes dos 16 plugins oficiais / community / capawesome
-keep class com.capacitorjs.plugins.** { *; }
-keep class community.capacitor.** { *; }
-keep class com.getcapacitor.community.** { *; }
-keep class io.capawesome.** { *; }
-keep class com.capawesome.** { *; }
-keep public class * extends org.apache.cordova.* {
    public <methods>;
    public <fields>;
}
-dontwarn com.getcapacitor.community.**

# CoordinatorLayout.LayoutParams usado por reflexão em EdgeToEdge.java
-keep class androidx.coordinatorlayout.widget.CoordinatorLayout$LayoutParams { *; }

# SQLCipher / AndroidX Security Crypto / Tink / Protobuf
-keep class net.sqlcipher.** { *; }
-dontwarn net.sqlcipher.**
-keep class androidx.security.crypto.** { *; }
-keep class com.google.crypto.tink.** { *; }
-keep class com.google.protobuf.** { *; }
-dontwarn com.google.crypto.tink.**
-dontwarn com.google.errorprone.annotations.**
-dontwarn javax.annotation.**

# WebView JS interfaces
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Anotações e assinaturas preservadas para reflexão + stack traces legíveis
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
