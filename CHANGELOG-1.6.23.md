# Liberté 1.6.23 — alignement AppForge V3 et livraison Release API 29

- Aligne les messages de l’application sur l’essai AppForge V3 de 168 heures; la durée effective reste déterminée et signée par le Worker central.
- Conserve la validation cryptographique locale de la preuve, la vérification serveur périodique et le verrouillage à expiration sans suppression des données locales.
- Conserve l’accès Cloud décidé exclusivement par le Worker après validation d’une preuve signée; aucun compte Cloud client n’est demandé.
- Conserve les fonctions de lecture, voix personnelle, voix système, téléprompteur, lecture en arrière-plan, sauvegarde/restauration et protection biométrique avec PIN de secours.
- Met à jour les trois variantes HTML, package et version Android : 1.6.23 / versionCode 2026122701.
- Le workflow de livraison ne publie désormais que l’APK Release signée API 29; aucun APK Debug ni Release API 23 n’est publié.

**Contrôles restant nécessaires :** vérifier que le Worker central accorde effectivement 168 heures pour LIBERTE, exécuter les tests CI après ce commit, confirmer la signature APK, puis tester activation, expiration, révocation et refus Cloud sur un appareil et un environnement de test dédiés.
