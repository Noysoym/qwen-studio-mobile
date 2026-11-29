# Qwen Studio Mobile 0.6 — native integration patch

Ce patch ajoute le raccordement natif du retour SSE et un bouton d'ouverture dans l'application Qwen.

## Modifications

- `SseMessageHandler.v()` est appelé à la fin du flux SSE. Après la mise à jour `MessageTreeState.K`, le patch récupère l'ID de réponse courant, lit le texte final avec `MessageTreeState.D(id).z()` puis l'envoie au WebView via `evaluateJavascript` sur le thread UI.
- `QwenWebViewActivity` enregistre le WebView actif et autorise uniquement le préfixe local `file:///android_asset/studio/` dans la vérification du bridge.
- `MainActivity` installe un bouton **Studio Roblox** qui reste masqué tant que le clavier de chat est fermé et ouvre `QwenWebViewActivity` lorsqu’il est visible.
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

Lancer ensuite **Actions → Build Qwen Studio Mobile 0.6 → Run workflow**. Le workflow produit `candidate-signed.apk`, signée avec une clé de test.

La clé de test ne permet pas une mise à jour par-dessus l'application Qwen officielle signée par son éditeur.

## Limite de validation

Le patcher a été exécuté sur des copies des trois fichiers Smali ciblés. Les modules JavaScript ont passé `node --check`, le workflow YAML a été analysé et un test XML a vérifié la présence des Parts et scripts dans l’export. La compilation Apktool complète, l’installation Android et l’ouverture du `.rbxlx` dans Roblox Studio restent à effectuer.


## Version 0.6 changes

- The native Studio launcher is hidden unless the chat keyboard is visible, so it no longer stays on the main screen.
- The editor uses Three.js WebGL when available and falls back to Three.js SVGRenderer when Android WebView cannot create a WebGL context.
- The editor accepts a valid final SSE command response even when the model omits the echoed request id; the response still must pass the strict command parser.
- Added local Luau script drafts (`Script`, `LocalScript`, `ModuleScript`) and an experimental `.rbxlx` XML exporter. Scripts are exported as source text and are not executed inside Qwen Studio.
- Removed the redundant untouched-baseline APK rebuild from the workflow to reduce build time.

The `.rbxlx` exporter is experimental. Validate exported files in Roblox Studio before using them in a published experience. The six requested milestones are not considered complete until the candidate APK is installed and exercised on a real Android runtime and the exported place is opened in Roblox Studio.
