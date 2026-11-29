.class public final Lcom/qwenstudio/bridge/QwenStudioEntry$2;
.super Ljava/lang/Object;
.implements Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;

.field private final root:Landroid/view/View;
.field private final button:Landroid/view/View;
.field private final threshold:I

.method public constructor <init>(Landroid/view/View;Landroid/view/View;I)V
    .locals 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lcom/qwenstudio/bridge/QwenStudioEntry$2;->root:Landroid/view/View;
    iput-object p2, p0, Lcom/qwenstudio/bridge/QwenStudioEntry$2;->button:Landroid/view/View;
    iput p3, p0, Lcom/qwenstudio/bridge/QwenStudioEntry$2;->threshold:I
    return-void
.end method

.method public onGlobalLayout()V
    .locals 5
    new-instance v0, Landroid/graphics/Rect;
    invoke-direct {v0}, Landroid/graphics/Rect;-><init>()V
    iget-object v1, p0, Lcom/qwenstudio/bridge/QwenStudioEntry$2;->root:Landroid/view/View;
    invoke-virtual {v1}, Landroid/view/View;->getRootView()Landroid/view/View;
    move-result-object v1
    invoke-virtual {v1, v0}, Landroid/view/View;->getWindowVisibleDisplayFrame(Landroid/graphics/Rect;)V
    iget v2, v0, Landroid/graphics/Rect;->bottom:I
    invoke-virtual {v1}, Landroid/view/View;->getHeight()I
    move-result v3
    sub-int/2addr v3, v2
    iget v4, p0, Lcom/qwenstudio/bridge/QwenStudioEntry$2;->threshold:I
    if-le v3, v4, :hide
    const/4 v2, 0x0
    goto :apply
    :hide
    const/16 v2, 0x8
    :apply
    iget-object v4, p0, Lcom/qwenstudio/bridge/QwenStudioEntry$2;->button:Landroid/view/View;
    invoke-virtual {v4, v2}, Landroid/view/View;->setVisibility(I)V
    return-void
.end method
