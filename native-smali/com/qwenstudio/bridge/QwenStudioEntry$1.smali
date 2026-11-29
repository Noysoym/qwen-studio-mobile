.class public final Lcom/qwenstudio/bridge/QwenStudioEntry$1;
.super Ljava/lang/Object;
.implements Landroid/view/View$OnClickListener;

.field private final activity:Landroid/app/Activity;

.method public constructor <init>(Landroid/app/Activity;)V
    .locals 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lcom/qwenstudio/bridge/QwenStudioEntry$1;->activity:Landroid/app/Activity;
    return-void
.end method

.method public final onClick(Landroid/view/View;)V
    .locals 4
    iget-object v0, p0, Lcom/qwenstudio/bridge/QwenStudioEntry$1;->activity:Landroid/app/Activity;
    new-instance v1, Landroid/content/Intent;
    const-class v2, Lcom/aliyun/tongyi/browser/QwenWebViewActivity;
    invoke-direct {v1, v0, v2}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V
    const-string v2, "targetUrl"
    const-string v3, "file:///android_asset/studio/index.html"
    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;
    const-string v2, "pha_header_title"
    const-string v3, "Qwen Studio Roblox"
    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;
    invoke-virtual {v0, v1}, Landroid/app/Activity;->startActivity(Landroid/content/Intent;)V
    return-void
.end method
