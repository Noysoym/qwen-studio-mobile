#!/usr/bin/env python3
"""Apply the Qwen Studio native bridge + in-app entry patch to an Apktool tree."""
from pathlib import Path
import sys

ROOT = Path(sys.argv[1]).resolve()
HERE = Path(__file__).resolve().parents[1]

def read(rel):
    p = ROOT / rel
    if not p.is_file():
        raise SystemExit(f"Missing decoded source: {p}")
    return p, p.read_text(encoding="utf-8")

def replace_once(text, old, new, label):
    n = text.count(old)
    if n != 1:
        raise SystemExit(f"{label}: expected exactly one anchor, found {n}")
    return text.replace(old, new, 1)

# 1) At the actual SSE terminal event, read the final ANSWER phase from the
# same MessageTreeState item that Qwen has just marked FINISHED.
rel = Path("smali/ai/qwenlm/chat/android/clean/feature/chat/data/msg/SseMessageHandler.smali")
p, s = read(rel)
method_start = s.index(".method private final v(Ljava/lang/String;Ljava/lang/String;)V")
locals_pos = s.index("    .locals 2", method_start)
s = s[:locals_pos] + s[locals_pos:].replace("    .locals 2", "    .locals 3", 1)
anchor = """    invoke-virtual {v0, p1, p2}, Lai/qwenlm/chat/android/clean/feature/chat/domain/MessageTreeState;->K(Ljava/lang/String;Ljava/lang/String;)V

    .line 52
    .line 53
    .line 54
    return-void
.end method
"""
insert = """    invoke-virtual {v0, p1, p2}, Lai/qwenlm/chat/android/clean/feature/chat/domain/MessageTreeState;->K(Ljava/lang/String;Ljava/lang/String;)V

    # QwenStudio: forward the finalized SSE answer from the actual message state.
    iget-object v0, p0, Lai/qwenlm/chat/android/clean/feature/chat/data/msg/SseMessageHandler;->b:Lai/qwenlm/chat/android/clean/feature/chat/domain/e;
    invoke-virtual {v0, p1}, Lai/qwenlm/chat/android/clean/feature/chat/domain/MessageTreeState;->A(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    if-eqz p2, :qwen_studio_use_current_response
    invoke-virtual {v0, p2}, Lai/qwenlm/chat/android/clean/feature/chat/domain/MessageTreeState;->D(Ljava/lang/String;)Lai/qwenlm/chat/android/clean/feature/chat/ui/o7;
    move-result-object v2
    if-eqz v2, :qwen_studio_use_current_response
    move-object v1, p2
    :qwen_studio_use_current_response
    if-eqz v1, :qwen_studio_sse_done
    invoke-virtual {v0, v1}, Lai/qwenlm/chat/android/clean/feature/chat/domain/MessageTreeState;->D(Ljava/lang/String;)Lai/qwenlm/chat/android/clean/feature/chat/ui/o7;
    move-result-object v0
    if-eqz v0, :qwen_studio_sse_done
    invoke-virtual {v0}, Lai/qwenlm/chat/android/clean/feature/chat/ui/o7;->z()Ljava/lang/String;
    move-result-object v2
    invoke-static {p1, v1, v2}, Lcom/qwenstudio/bridge/QwenStudioNativeBridge;->dispatch(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    :qwen_studio_sse_done

    .line 52
    .line 53
    .line 54
    return-void
.end method
"""
s = replace_once(s, anchor, insert, "SSE terminal hook")
p.write_text(s, encoding="utf-8")

# 2) Enable the native JS bridge for this exact bundled asset prefix only.
rel = Path("smali_classes5/com/aliyun/tongyi/browser/QwenWebViewActivity.smali")
p, s = read(rel)
anchor = """    invoke-virtual {v0, p1}, Lcom/aliyun/tongyi/browser/v;->isInRouterWhiteList(Ljava/lang/String;)Z

    .line 59
    .line 60
    .line 61
    move-result v0

    .line 62
    if-eqz v0, :cond_1
"""
insert = """    invoke-virtual {v0, p1}, Lcom/aliyun/tongyi/browser/v;->isInRouterWhiteList(Ljava/lang/String;)Z

    .line 59
    .line 60
    .line 61
    move-result v0

    # QwenStudio: narrowly allow the bundled editor asset; all other URLs
    # continue to use Qwen's original router whitelist.
    if-eqz v0, :qwen_studio_whitelist_check
    goto :qwen_studio_whitelist_done
    :qwen_studio_whitelist_check
    const-string v3, "file:///android_asset/studio/"
    invoke-virtual {p1, v3}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z
    move-result v0
    :qwen_studio_whitelist_done

    .line 62
    if-eqz v0, :cond_1
"""
s = replace_once(s, anchor, insert, "local editor whitelist")

anchor = """    iput-object v3, p0, Lcom/aliyun/tongyi/browser/QwenWebViewActivity;->webView:Lai/qwenlm/chat/android/browser/QXWebView;

    .line 14
"""
insert = """    iput-object v3, p0, Lcom/aliyun/tongyi/browser/QwenWebViewActivity;->webView:Lai/qwenlm/chat/android/browser/QXWebView;
    invoke-static {v3}, Lcom/qwenstudio/bridge/QwenStudioNativeBridge;->setWebView(Lai/qwenlm/chat/android/browser/QXWebView;)V

    .line 14
"""
s = replace_once(s, anchor, insert, "WebView registration")

anchor = """    iget-object v1, p0, Lcom/aliyun/tongyi/browser/QwenWebViewActivity;->webView:Lai/qwenlm/chat/android/browser/QXWebView;

    .line 34
"""
insert = """    invoke-static {}, Lcom/qwenstudio/bridge/QwenStudioNativeBridge;->clear()V
    iget-object v1, p0, Lcom/aliyun/tongyi/browser/QwenWebViewActivity;->webView:Lai/qwenlm/chat/android/browser/QXWebView;

    .line 34
"""
s = replace_once(s, anchor, insert, "WebView cleanup")
p.write_text(s, encoding="utf-8")

# 3) Add an in-app entry button to Qwen's main Activity. The helper is defensive
# and catches UI attachment failures so it cannot block Qwen startup.
rel = Path("smali/ai/qwenlm/chat/android/MainActivity.smali")
p, s = read(rel)
start = s.index(".method protected onCreate(Landroid/os/Bundle;)V")
end = s.index(".end method", start) + len(".end method")
method = s[start:end]
if method.count("return-void") != 1:
    raise SystemExit("MainActivity.onCreate: expected one success return")
method = replace_once(
    method,
    "    return-void\n\n    .line 260",
    "    invoke-static {p0}, Lcom/qwenstudio/bridge/QwenStudioEntry;->install(Landroid/app/Activity;)V\n\n    return-void\n\n    .line 260",
    "MainActivity in-app entry hook",
)
s = s[:start] + method + s[end:]
p.write_text(s, encoding="utf-8")

# 4) Copy the tiny native helper classes into the primary smali tree.
out = ROOT / "smali_classes11/com/qwenstudio/bridge"
out.mkdir(parents=True, exist_ok=True)
for src in (HERE / "native-smali/com/qwenstudio/bridge").glob("*.smali"):
    dest = out / src.name
    if dest.exists():
        raise SystemExit(f"Refusing to overwrite existing class: {dest}")
    dest.write_text(src.read_text(encoding="utf-8"), encoding="utf-8")

print("Native Qwen Studio patch applied.")
print("- SSE final answer -> WebView callback")
print("- local editor asset bridge whitelist")
print("- WebView lifecycle registration/cleanup")
print("- chat-keyboard-only Studio Roblox entry button")
