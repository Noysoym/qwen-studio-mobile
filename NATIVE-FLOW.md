# Flux natif de réponse Qwen — 0.6

1. Dans `MainActivity`, le bouton Studio reste masqué tant que le clavier n'est pas ouvert. Lorsqu'il est visible, il ouvre `QwenWebViewActivity` sur `file:///android_asset/studio/index.html`.
2. La vérification native autorise le bridge uniquement pour le préfixe `file:///android_asset/studio/`; QXWebView active alors son bridge existant.
3. L'éditeur envoie `AIChat.sendMsg` avec `query`, `ai_tool_scene`, `meta_data` et `chat_req_id`.
4. À la fin du flux SSE, `SseMessageHandler.v(chatId, responseId)` finalise l'état via `MessageTreeState.K`.
5. Le hook lit l'identifiant courant (`A(chatId)` en repli), récupère le modèle `D(responseId)` puis son texte ANSWER via `o7.z()`.
6. `QwenStudioNativeBridge` construit un événement JSON échappé et le poste sur le thread UI du WebView.
7. `window.QwenStudio.receiveAgentEvent` corrèle la réponse par identifiant quand disponible, valide le format des commandes, puis applique uniquement les opérations autorisées.
8. Les commandes peuvent créer/modifier/supprimer des Parts et des scripts Luau. Aucun code Luau n'est exécuté dans l'éditeur.

Le hook reçoit uniquement la réponse finale SSE complète. Le flux token-par-token/partiel n'est pas exposé.
