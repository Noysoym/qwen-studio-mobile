.class public final Lcom/qwenstudio/bridge/QwenStudioEntry;
.super Ljava/lang/Object;

.method public static install(Landroid/app/Activity;)V
    .locals 12
    :try_start_0
    const v0, 0x01020002
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;
    move-result-object v0
    instance-of v1, v0, Landroid/widget/FrameLayout;
    if-eqz v1, :done
    check-cast v0, Landroid/widget/FrameLayout;

    invoke-virtual {p0}, Landroid/app/Activity;->getResources()Landroid/content/res/Resources;
    move-result-object v1
    invoke-virtual {v1}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;
    move-result-object v1
    iget v2, v1, Landroid/util/DisplayMetrics;->density:F

    const/high16 v3, 0x43180000    # 152dp
    mul-float v3, v3, v2
    float-to-int v3, v3
    const/high16 v4, 0x42400000    # 48dp
    mul-float v4, v4, v2
    float-to-int v4, v4
    const/high16 v5, 0x41800000    # 16dp
    mul-float v5, v5, v2
    float-to-int v5, v5

    new-instance v6, Landroid/widget/Button;
    invoke-direct {v6, p0}, Landroid/widget/Button;-><init>(Landroid/content/Context;)V
    const-string v7, "Studio Roblox"
    invoke-virtual {v6, v7}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V
    const/4 v7, 0x0
    invoke-virtual {v6, v7}, Landroid/widget/TextView;->setAllCaps(Z)V
    const/4 v7, -0x1
    invoke-virtual {v6, v7}, Landroid/widget/TextView;->setTextColor(I)V
    new-instance v7, Landroid/graphics/drawable/ColorDrawable;
    const v8, -0xc08b29
    invoke-direct {v7, v8}, Landroid/graphics/drawable/ColorDrawable;-><init>(I)V
    invoke-virtual {v6, v7}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V
    const/4 v9, 0x0
    invoke-virtual {v6, v5, v9, v5, v9}, Landroid/view/View;->setPadding(IIII)V
    const/high16 v7, 0x41000000    # 8dp
    mul-float v7, v7, v2
    invoke-virtual {v6, v7}, Landroid/view/View;->setElevation(F)V
    const-string v7, "Ouvrir Qwen Studio Roblox"
    invoke-virtual {v6, v7}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    # Keep the launcher hidden until the chat keyboard is open.
    const/16 v7, 0x8
    invoke-virtual {v6, v7}, Landroid/view/View;->setVisibility(I)V
    new-instance v7, Landroid/widget/FrameLayout$LayoutParams;
    const/16 v8, 0x35    # TOP | RIGHT
    invoke-direct {v7, v3, v4, v8}, Landroid/widget/FrameLayout$LayoutParams;-><init>(III)V
    invoke-virtual {v7, v5, v5, v5, v5}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V
    new-instance v8, Lcom/qwenstudio/bridge/QwenStudioEntry$1;
    invoke-direct {v8, p0}, Lcom/qwenstudio/bridge/QwenStudioEntry$1;-><init>(Landroid/app/Activity;)V
    invoke-virtual {v6, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V
    invoke-virtual {v0, v6, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    new-instance v8, Lcom/qwenstudio/bridge/QwenStudioEntry$2;
    const/high16 v9, 0x43160000    # 150dp
    mul-float v9, v9, v2
    float-to-int v9, v9
    invoke-direct {v8, v0, v6, v9}, Lcom/qwenstudio/bridge/QwenStudioEntry$2;-><init>(Landroid/view/View;Landroid/view/View;I)V
    invoke-virtual {v0}, Landroid/view/View;->getViewTreeObserver()Landroid/view/ViewTreeObserver;
    move-result-object v10
    invoke-virtual {v10, v8}, Landroid/view/ViewTreeObserver;->addOnGlobalLayoutListener(Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;)V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0
    :done
    return-void
    :catch_0
    move-exception v0
    return-void
.end method
