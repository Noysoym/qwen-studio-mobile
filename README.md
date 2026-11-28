# Qwen Studio Mobile — GitHub Actions build workspace

This private repository is a first reproducible build stage for the supplied Qwen Studio 2.5.1 APK.

## What this first workflow does

1. Extracts `Qwen_release.apk` from `input/Qxenjjb.zip`.
2. Decodes it with Apktool on an Ubuntu GitHub Actions runner.
3. Places the current 3D editor web assets in `assets/studio/`.
4. Rebuilds, zipaligns and signs a **test APK**.
5. Publishes the APK as a workflow artifact.

## Important limitation

This is a build-pipeline validation package, **not yet the completed Roblox Studio integration**. The editor assets are staged inside the APK, but no native activity/Compose entry point or Qwen local-agent response pipeline has been patched yet. The workflow must pass before we start modifying native Smali. The test signing key is temporary and changes on every run; uninstall the official Qwen app before testing this separately signed APK. Do not use it as an update to the official app.

## Create the private repository from Android

1. On GitHub, create an empty repository named `qwen-studio-mobile` and set visibility to **Private**. Do not initialize it with a README.
2. Extract this starter ZIP in Termux. Enable shared storage first with `termux-setup-storage` if needed.
3. In Termux, install Git: `pkg install git`.
4. Open the extracted folder and run:

```sh
git init -b main
git config user.name "YOUR_GITHUB_USERNAME"
git config user.email "YOUR_GITHUB_EMAIL"
git add .
git commit -m "Add Qwen APK build workspace"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/qwen-studio-mobile.git
git push -u origin main
```

GitHub may ask for authentication. Use a fine-grained Personal Access Token with access only to this private repository and **Contents: Read and write**. Enter the token only in Termux when Git asks for a password; never paste it into ChatGPT or commit it to the repository.

## Run the build

Open the repository on GitHub → **Actions** → **Build Qwen Studio Mobile APK** → **Run workflow**. Wait for the run to finish. Download `QwenStudioMobile-test-apk` from the Artifacts section.

If the build fails, send the failed step and its log (remove any secrets). Do not send access tokens.
