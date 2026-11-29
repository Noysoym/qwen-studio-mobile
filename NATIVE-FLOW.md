# Flux natif de réponse Qwen

1. Le bouton Studio ouvre `QwenWebViewActivity` sur `file:///android_asset/studio/index.html`.
2. La vérification native autorise le bridge uniquement pour le préfixe `file:///android_asset/studio/`; QXWebView active alors son bridge existant.
3. L'éditeur envoie `AIChat.sendMsg` avec `chat_req_id` et un identifiant unique dans le prompt.
4. À la fin du flux SSE, `SseMessageHandler.v(chatId, responseId)` finalise l'état via `MessageTreeState.K`.
5. Le hook lit l'identifiant de réponse courant (`A(chatId)` en repli), récupère le modèle `D(responseId)` puis son texte ANSWER via `o7.z()`.
6. `QwenStudioNativeBridge` construit un événement JSON échappé et le poste sur le thread UI du WebView.
7. `window.QwenStudio.receiveAgentEvent` vérifie la corrélation, valide le JSON de commandes et n'applique que les opérations autorisées.

Le hook est sur l'événement de fin SSE : la réponse complète est transmise. Le flux token-par-token/partiel n'est pas encore exposé par cette version.
