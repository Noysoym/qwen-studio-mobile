# État du patch 0.6

| Élément | État |
|---|---|
| Bouton Studio | Modifié : masqué lorsque le clavier est fermé, visible lorsque le clavier est ouvert dans MainActivity. Ce filtrage est une approximation de l'écran de chat. |
| Réponse Qwen | Hook natif sur la fin SSE et transmission du texte final au WebView. Le flux token par token n'est pas exposé. |
| Corrélation | Une seule requête en attente, identifiant utilisé quand disponible, validation stricte du JSON en repli, expiration à 120 s. |
| Moteur 3D | WebGL avec repli SVGRenderer si la création du contexte WebGL échoue. |
| Scripts Luau | Éditeur local Script/LocalScript/ModuleScript et commandes IA create/set/delete_script. |
| Export Roblox | Génération d'un fichier XML `.rbxlx` avec Parts et scripts. Format expérimental, non encore ouvert dans Roblox Studio. |
| Tests JavaScript | `node --check` réussi sur les trois modules. |
| Tests commandes | Cas de création de Parts/scripts et rejet d'un script trop long validés. |
| Test XML | XML parsé par ElementTree; Workspace, Part, Script et LocalScript vérifiés. |
| Patcher Smali | Exécuté avec succès sur une copie des trois classes cibles; classes du bridge générées dans `smali_classes11`. |
| Compilation Apktool | À exécuter dans GitHub Actions. |
| Test Limrun | En attente d'une URL publique de l'APK candidate. L'émulateur actuellement connecté ne contient pas l'APK Qwen. |
| Validation Roblox Studio | À faire avec Roblox Studio; non disponible sur l'émulateur Android actuel. |

Aucune APK 0.6 n'est incluse. Le code source et le workflow sont prêts pour une nouvelle compilation, mais la validation Android et Roblox reste obligatoire.
