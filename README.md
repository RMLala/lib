# Liberté Premium 1.6.24 — Français / Malagasy

Application Android Capacitor (Release API 29) et interface HTML autonome. Les données de suivi restent sur l’appareil (avec synchronisation Cloud optionnelle par jeton de licence AppForge).

## Fonctionnalités principales (1.6.24)

- Démarrage protégé : la biométrie Android (`BIOMETRIC_WEAK`) est demandée en premier après retour au premier plan, avec repli manuel vers le PIN à 4 chiffres de Liberté.
- Licence AppForge V3 : essai de 7 jours (168 h), preuve signée hors ligne avec tolérance de 48 heures, revalidation serveur à la reprise et export de données conservé même si la licence expire.
- Impression PDF des ressources cochées via l’impression Android ou du navigateur.
- Sélection globale « Tout cocher / Tout décocher » et lecteur plein écran avec téléprompteur réglable et voix système / enregistrement personnel.
- Livraison Android restreinte à l’APK Release signée **API 29** (Android 10+) sur `main` via GitHub Actions (`.github/workflows/android-release.yml`).

## Développement

Exécute `npm ci`, puis `npm run sync` (`cap sync android && npm run prepare:android`). Configure les secrets de signature décrits dans `README-ANDROID.txt`, puis lance le workflow depuis l’onglet Actions.

## Sécurité V3

La version applicative courante (`1.6.24`, `versionCode 2026122901`) est définie dans `package.json` et appliquée à `android/app/build.gradle` par `npm run prepare:android`. Le plugin natif `LibertyDevice` expose `biometricAvailability()` et `authenticateBiometric()` (avec `authenticate()` conservé pour compatibilité). Les tests automatisés sont exécutés via `node --test tests/*.test.cjs`.
