.class public final Lcom/qwenstudio/bridge/QwenStudioNativeBridge;
.super Ljava/lang/Object;

.field private static webView:Lai/qwenlm/chat/android/browser/QXWebView;

.method public static setWebView(Lai/qwenlm/chat/android/browser/QXWebView;)V
    .locals 0
    sput-object p0, Lcom/qwenstudio/bridge/QwenStudioNativeBridge;->webView:Lai/qwenlm/chat/android/browser/QXWebView;
    return-void
.end method

.method public static clear()V
    .locals 1
    const/4 v0, 0x0
    sput-object v0, Lcom/qwenstudio/bridge/QwenStudioNativeBridge;->webView:Lai/qwenlm/chat/android/browser/QXWebView;
    return-void
.end method

# Called when Qwen finalizes an SSE response. The editor receives the exact
# response text held by MessageTreeState, not the sendMsg acknowledgement.
.method public static dispatch(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 5
    if-eqz p2, :done
    invoke-static {p2}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z
    move-result v0
    if-nez v0, :done
    sget-object v0, Lcom/qwenstudio/bridge/QwenStudioNativeBridge;->webView:Lai/qwenlm/chat/android/browser/QXWebView;
    if-eqz v0, :done

    new-instance v1, Ljava/lang/StringBuilder;
    const-string v2, "window.QwenStudio&&window.QwenStudio.receiveAgentEvent({status:'complete',requestId:"
    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    if-eqz p1, :empty_request
    invoke-static {p1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v2
    goto :append_request
    :empty_request
    const-string v2, "null"
    :append_request
    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    const-string v2, ",response:"
    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-static {p2}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v2
    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    const-string v2, "});"
    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v2

    new-instance v3, Lcom/qwenstudio/bridge/QwenStudioNativeBridge$DispatchRunnable;
    invoke-direct {v3, v0, v2}, Lcom/qwenstudio/bridge/QwenStudioNativeBridge$DispatchRunnable;-><init>(Lai/qwenlm/chat/android/browser/QXWebView;Ljava/lang/String;)V
    invoke-virtual {v0, v3}, Landroid/view/View;->post(Ljava/lang/Runnable;)Z
    :done
    return-void
.end method
