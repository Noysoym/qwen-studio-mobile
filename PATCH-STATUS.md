# État du patch 0.5

| Élément | État |
|---|---|
| Hook SSE final dans `SseMessageHandler` | Implémenté dans le patch Smali |
| Lecture du texte final via `MessageTreeState.D(id).z()` | Implémentée |
| Transmission vers WebView via `evaluateJavascript` sur UI thread | Implémentée |
| Autorisation du seul préfixe local de l'éditeur | Implémentée |
| Enregistrement/libération du WebView | Implémentés |
| Bouton Studio Roblox dans `MainActivity` | Implémenté |
| Vérification d'identifiant côté JavaScript | Implémentée |
| Three.js local | Géré par le workflow |
| Syntaxe JavaScript | Vérifiée avec `node --check` |
| Application du patcher sur les sources Smali ciblées | Vérifiée |
| Assemblage Apktool 2.11.1 | À exécuter dans GitHub Actions |
| Installation et test sur Limrun | Après génération de la candidate |

Aucune APK finale n'est incluse : elle doit être produite par le workflow, puis testée sur émulateur.
