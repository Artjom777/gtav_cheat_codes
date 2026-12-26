# gtav_cheat_codes

Android-приложение «Коды ГТА V»: справочник чит-кодов для GTA V.

## Готовый APK

`releases/gtav-cheats-1.5.0.apk` — установить на телефон с Android 5.0 и выше.
Файл подписан отладочным ключом, поэтому при установке разрешите установку из
неизвестных источников. Пакет: `com.gtav.codes`, версия 1.5.0.

## Как устроено

Интерфейс — HTML, CSS и JS в корне репозитория (`index.html`, `styles.css`,
`data.js`, `app.js`). Приложение на Android показывает их в WebView
(`android/app/src/main/java/com/gtav/codes/MainActivity.java`). Копирование
кода идёт через мост `Android.copy`.

## Сборка

APK собирается автоматически в GitHub Actions при каждом пуше
(`.github/workflows/build.yml`). Готовый файл лежит в артефакте
`gtav-cheats-apk`.

Локальная сборка через Gradle:

```bash
cd android
gradle assembleDebug
```

Файл появится в `android/app/build/outputs/apk/debug/app-debug.apk`.
