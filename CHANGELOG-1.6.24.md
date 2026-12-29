# Liberté 1.6.24 — tolérance hors ligne V3 de 48 heures

- Applique la tolérance hors ligne AppForge V3 de **48 heures** après la dernière vérification serveur valide.
- Applique la même limite si le téléphone est connecté mais que le Worker est temporairement indisponible.
- Après 48 heures sans vérification serveur valide, l'accès est verrouillé; les données locales restent conservées et exportables.
- Une révocation confirmée par le Worker reste prioritaire et verrouille immédiatement l'accès.
- Conserve l'essai central de 7 jours / 168 heures, le contrôle serveur à la reprise, le Cloud par jeton et les fonctions existantes.
- Version npm/HTML/Android : **1.6.24**; versionCode **2026122901**.
- Les anciennes versions sont conservées.

## Vérifications
- Tests automatisés couvrant les copies HTML, l'expiration/révocation, le retour au premier plan et la limite de 48 heures.
- CI : synchronisation Capacitor et compilation de contrôle Release API29.
- APK de production : Release signée API29 uniquement, avec vérification de l'empreinte du certificat existant.
- Essais sur appareil physique encore nécessaires pour stabilité Android, biométrie, voix et lecture en arrière-plan.
