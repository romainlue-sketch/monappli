# Muscu Lgrs
Application web (PWA) de suivi musculation et forme : poids, mensurations, entraînement, nutrition, objectifs, bilans.
Données locales à l'appareil, sauvegarde JSON dans Paramètres.

## Application Android (Samsung, lecture des pas via Health Connect)

Le workflow `.github/workflows/android.yml` emballe l'appli web avec Capacitor et publie un APK dans la release `android-latest`.
Lancer : onglet Actions > Android APK > Run workflow. Les données de l'APK sont séparées de celles du site : exporter puis importer via Réglages.
