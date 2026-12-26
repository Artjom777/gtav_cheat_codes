# gtav_cheat_codes

Android-приложение «Коды ГТА V»: справочник чит-кодов для GTA V.

## Готовый APK

`releases/gtav-cheats-1.5.0.apk` — установить на телефон с Android 5.0 и выше.
Файл подписан, поэтому при установке разрешите установку из неизвестных
источников. Пакет: `com.gtav.codes`, версия 1.5.0.

## Одна подпись для всех сборок

Все сборки подписываются одним ключом: `android/keystore/gtav-codes.jks`
(alias `androiddebugkey`, пароль `android`). Поэтому новые APK ставятся поверх
старых без удаления приложения. Этим же ключом подписан файл в `releases/`.

## Персонализация

В настройках, раздел «Персонализация»:

- тема: системная, светлая, тёмная, динамичная (цвет из обоев, Android 12+);
- основной цвет: 8 цветов Material You и свой цвет.

Выбор хранится на устройстве. Тёмная и светлая темы переключаются сразу.

## Как устроено

Интерфейс — HTML, CSS и JS в корне репозитория (`index.html`, `styles.css`,
`data.js`, `app.js`). Приложение на Android показывает их в WebView
(`android/app/src/main/java/com/gtav/codes/MainActivity.java`). Копирование
кода, системный цвет темы и кнопка «Назад» идут через мост `Android`.

## Сборка

APK собирается автоматически в GitHub Actions при каждом пуше
(`.github/workflows/build.yml`). Готовый файл лежит в артефакте
`gtav-cheats-apk`.

Локальная сборка через Gradle:

```bash
cd android
gradle assembleRelease
```

Файл появится в `android/app/build/outputs/apk/release/app-release.apk`.
