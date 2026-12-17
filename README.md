# knowledge-visualizer

**知识可视化**是一款中文 Codex Skill。它把一个问题做成能直接在浏览器打开的交互式 HTML，帮助你理解过程或空间结构。生成的页面无需服务器或外部脚本。

## 使用

```sh
git clone https://github.com/JingwenWu09/knowledge-visualizer.git ~/.codex/skills/knowledge-visualizer
```

在 Codex 中选择一种方式提问：

**二维流程图**

> $knowledge-visualizer 从点击收藏到重新打开网页，数据是怎么往返的？做成能逐步播放的流程图，对比正常返回和未登录两种情况。

切换情境、逐步播放，或点选某个节点查看它接收和传出的数据。

**三维教学模型**

> $knowledge-visualizer 做一个可以旋转的磷脂双层示意模型，让我能移开前排，看看亲水头部和疏水尾部朝向哪里。

拖动旋转、滚轮缩放、点选部件。在设有可移除外层的模型中，还能查看内部结构。几何模型用于解释相对位置，不是精确物理模拟。

生成器只需要 Python 3 标准库。输入格式见[二维流程](references/flow.md)和[三维结构](references/spatial.md)。也可以从 [knowledge-map](https://github.com/JingwenWu09/knowledge-map) 整理的知识地图中挑选一个环节制作演示。
