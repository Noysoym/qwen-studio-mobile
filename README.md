# Qwen Studio Mobile 0.5 — native integration patch

Ce patch ajoute le raccordement natif du retour SSE et un bouton d'ouverture dans l'application Qwen.

## Modifications

- `SseMessageHandler.v()` est appelé à la fin du flux SSE. Après la mise à jour `MessageTreeState.K`, le patch récupère l'ID de réponse courant, lit le texte final avec `MessageTreeState.D(id).z()` puis l'envoie au WebView via `evaluateJavascript` sur le thread UI.
- `QwenWebViewActivity` enregistre le WebView actif et autorise uniquement le préfixe local `file:///android_asset/studio/` dans la vérification du bridge.
- `MainActivity` installe un bouton **Studio Roblox** qui ouvre `QwenWebViewActivity` sur `assets/studio/index.html`.
- Le pont est libéré à la fermeture du WebView.
- L'éditeur vérifie l'identifiant de requête transmis par Qwen ou recopié dans la réponse JSON avant d'appliquer les commandes.
- Three.js est embarqué localement par le workflow.

## Intégration dans le dépôt GitHub

Copier les dossiers/fichiers de cette archive à la racine du dépôt en conservant les chemins :

- `.github/workflows/build-apk.yml`
- `editor/`
- `native-smali/`
- `tools/apply_native_patch.py`

Le dépôt doit déjà contenir l'archive originale à `input/Qxenjjb.zip`, avec `Qxen.zip/Qwen_release.apk` à l'intérieur.

Lancer ensuite **Actions → Build Qwen Studio Mobile 0.5 → Run workflow**. Le workflow produit deux APK signées avec une clé de test :

- `baseline-signed.apk` : reconstruction sans modifications natives ;
- `candidate-signed.apk` : éditeur + raccordement SSE + bouton intégré.

La clé de test ne permet pas une mise à jour par-dessus l'application Qwen officielle signée par son éditeur.

## Limite de validation

Le patcher a été exécuté sur des copies des trois fichiers Smali ciblés, et le JavaScript a passé `node --check`. La compilation Apktool et les essais sur émulateur restent nécessaires avant de considérer l'APK candidate comme fonctionnelle. Le workflow effectue la compilation et publie les deux APK ; l'installation et les essais Limrun doivent suivre sur la candidate.
