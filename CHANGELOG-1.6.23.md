# Liberté 1.6.23 — alignement AppForge V3 et essai de 7 jours

- Aligne les libellés et messages de l'application sur l'essai AppForge V3 de **168 heures (7 jours)**.
- Le Worker central reste l'autorité pour créer, vérifier et expirer les essais; le client ne prolonge jamais une preuve signée.
- Conserve l'identifiant produit `LIBERTE`, le jeton Cloud obtenu auprès du Worker, la synchronisation offline-first et la conservation des données locales.
- Met à jour les versions HTML, npm et Android; versionCode `2026122701`.
- Préserve les versions précédentes.

## Vérifications
- Les tests automatisés doivent confirmer les trois copies HTML, l'absence d'anciens libellés 72 h, l'intégration Cloud sans compte client, les sauvegardes Android et la configuration API29 Release.
- La CI sur Pull Request valide les tests et la synchronisation Capacitor sans publier d'APK Debug.
- La CI sur push construit et publie uniquement l'APK **Release signée API29**.

## Limites
La configuration source du Worker central indique `TRIAL_HOURS=168`. La durée réellement appliquée en production et l'émission Cloud doivent être confirmées par une vérification de déploiement et un essai dédié. La révocation et le refus Cloud après révocation restent à tester indépendamment.
