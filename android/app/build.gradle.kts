plugins {
    id("com.android.application")
}

android {
    namespace = "com.gtav.codes"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.gtav.codes"
        minSdk = 21
        targetSdk = 34
        versionCode = 3
        versionName = "1.0.0"
    }

    signingConfigs {
        create("release") {
            storeFile = rootProject.file("keystore/gtav-codes.jks")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("web-assets"))
}

/** Копирует файлы приложения из корня репозитория в assets APK. */
val copyWebAssets by tasks.registering(Copy::class) {
    from(rootProject.projectDir.parentFile) {
        include("index.html", "styles.css", "data.js", "app.js")
    }
    into(layout.buildDirectory.dir("web-assets"))
}

tasks.named("preBuild") {
    dependsOn(copyWebAssets)
}
