# 四PO街 · HTML 太极轮转加载组件

无需框架，无第三方库，也不依赖网络音视频。原图保持不变，Canvas 独立绘制旋转太极、实时填充纹理和移动光效。

## 文件
- loading-background.png：原始 1672×941 加载模板
- loading-screen.js：可复用加载界面（包含必要 CSS）
- demo.html：打开即可预览、拖动进度条和模拟加载

## 接入自己的游戏
1. 把 loading-background.png 与 loading-screen.js 放入项目合适目录。
2. 在游戏的 HTML 文件中添加脚本，创建实例。路径按项目实际情况修改。
3. 游戏完成资源加载、规则初始化及场景准备后，再调用 finish()。

```html
<script src="./loading-screen.js"></script>
<script>
const loading = new GameLoadingScreen({
  imageUrl: './loading-background.png',
  rotationMs: 6000, // 太极每圈 6 秒
  fadeMs: 450
});

// 根据真实任务完成情况更新百分比：0 到 100。
loading.setProgress(0);
// 例如：加载了 15 项 / 共 40 项资源
loading.setProgress(15 / 40 * 100);

// 当真正加载完毕、游戏场景可以交互时：
// await loading.finish();
</script>
```

## 按资源数量计算真实进度

以下示例使用游戏项目里已有的图片路径数组 cardImageUrls（自行替换为自己的数组）。
失败时不应把该资源当作成功，也不应强制进入游戏。

```js
async function loadGameImages(cardImageUrls) {
  await loading.ready;
  let loaded = 0;

  await Promise.all(cardImageUrls.map(async url => {
    const image = new Image();
    image.src = url;
    await image.decode(); // 等待该图片成功读取并解码
    loaded++;
    loading.setProgress(loaded / cardImageUrls.length * 100);
    return image;
  }));

  // 如果后面还有规则初始化、音效解码或场景构建，
  // 需要等那些任务完成后再调用 finish。
  await loading.finish();
}
```

上面的例子假设图片是全部加载任务。项目如果还有其他加载阶段，使用下面的权重方式。

## 多阶段真实加载
runTasks() 按任务权重加权汇总进度，各任务按顺序执行，内部可以并行。
run(report) 返回的 Promise 真正完成时，才计为该任务完成。
report() 可选，传 0 到 1；没有可测量的中间进度时可不调用。
以下函数名是示例占位，必须换成项目自己现有的加载函数。

```js
await loading.runTasks([
  { weight: 35, run: report => loadCardImages(report) },
  { weight: 20, run: report => loadAudioFiles(report) },
  { weight: 20, run: () => initializeRules() },
  { weight: 25, run: () => prepareGameScene() }
]);
// 所有 Promise 完成后自动达到 100%，淡出并显示游戏。
```

也可以调用 loading.runTasks(tasks, {autoFinish:false})，等待
后续工作完成后再手动调用 loading.finish()。

## API
- ready：加载模板素材完成后 resolved 的 Promise。
- show({reset:true})：再次显示界面，默认将进度复位。
- setProgress(0–100)：立即更新进度的目标值及可访问性状态。
- runTasks(tasks, options)：按真实任务完成情况更新进度；任务失败不自动淡出。
- finish()：显示 100%，等待 180 ms 后淡出。
- destroy()：销毁界面并停止动画。

原图比例为 1672:941（接近 16:9）。其他屏幕比例自动留深色边，避免裁去标题或进度条；自动响应横竖屏。支持系统减少动态效果设置。
示例的“模拟加载”只是展示动画，不代表真实游戏加载。接入时不需要 demo.html 中的演示控制条，只需 JS 与 PNG。
