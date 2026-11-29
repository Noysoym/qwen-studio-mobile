.class public final Lcom/qwenstudio/bridge/QwenStudioNativeBridge$DispatchRunnable;
.super Ljava/lang/Object;
.implements Ljava/lang/Runnable;

.field private final view:Lai/qwenlm/chat/android/browser/QXWebView;
.field private final script:Ljava/lang/String;

.method public constructor <init>(Lai/qwenlm/chat/android/browser/QXWebView;Ljava/lang/String;)V
    .locals 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lcom/qwenstudio/bridge/QwenStudioNativeBridge$DispatchRunnable;->view:Lai/qwenlm/chat/android/browser/QXWebView;
    iput-object p2, p0, Lcom/qwenstudio/bridge/QwenStudioNativeBridge$DispatchRunnable;->script:Ljava/lang/String;
    return-void
.end method

.method public final run()V
    .locals 3
    iget-object v0, p0, Lcom/qwenstudio/bridge/QwenStudioNativeBridge$DispatchRunnable;->view:Lai/qwenlm/chat/android/browser/QXWebView;
    if-eqz v0, :done
    iget-object v1, p0, Lcom/qwenstudio/bridge/QwenStudioNativeBridge$DispatchRunnable;->script:Ljava/lang/String;
    const/4 v2, 0x0
    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    :done
    return-void
.end method
