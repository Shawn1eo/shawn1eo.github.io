# Xiangting Liu · 刘相廷

[English](https://shawn1eo.github.io/)　[中文](https://shawn1eo.github.io/?lang=zh)

My academic homepage and working papers. The site runs on GitHub Pages and uses plain HTML, CSS and JavaScript.

## 更新主页

在 GitHub 上打开 [index.html](./index.html)，点击编辑图标。搜索论文题名或下方的短名称，修改同一段里的中英文内容。保存到 main 分支后，GitHub Pages 会重新部署网站。浏览器可以直接打开本地 index.html 预览。

| 论文 | 固定链接 |
| --- | --- |
| 上下文梯度 | [pom](https://shawn1eo.github.io/#pom) |
| 机会约束 | [ccw](https://shawn1eo.github.io/#ccw) |
| 竞争推断与隐私 | [context-dp](https://shawn1eo.github.io/#context-dp) |
| 隐性混杂 | [confounding](https://shawn1eo.github.io/#confounding) |
| 双向盐扩散 | [brine-diffusion](https://shawn1eo.github.io/#brine-diffusion) |
| 正渗透系统设计 | [brine-design](https://shawn1eo.github.io/#brine-design) |

- 新增论文时，先在 `index.html` 找到“主要工作”或“次要工作”，在对应的 `paper-group` 内复制同类论文的整个 `<article>…</article>`，给它一个独立的 `id`，同时修改标题链接和 BibTeX 区域的目标名称。发表状态使用 `data-kind="working"` 或 `data-kind="published"`，筛选时会自动统计数量并隐藏没有匹配论文的组。
- 更换下载文件时，在 [cv](./cv/) 或 [papers](./papers/) 中上传同名 PDF，原来发出去的链接可以继续使用。论文发表后可补上 DOI、正式作者顺序、卷期和引用信息。
- 此仓库及提交历史公开。上传前检查文件内容、批注和元数据。未获公开授权的文章请使用出版社页面链接。

网站无须构建。布局在 [site.css](./site.css)，筛选与复制链接在 [site.js](./site.js)。

## 交互演示

两幅图都在浏览器内使用固定种子的合成数据计算。参数为演示所选，具体公式可在“放大与公式”中展开。数学模型在 [models.js](./models.js)，绘图与交互在 [lab.js](./lab.js)，样式在 [lab.css](./lab.css)。

- [上下文梯度（Contextual Gradient）](https://shawn1eo.github.io/?lang=zh&demo=pom#demo) 以论文例 9 为基础。点击价格与订货量平面可设定共同起点。实线为期望损失的真实梯度下降，虚线使用近邻估计的上下文梯度。放大后切换到总体极限并把价格敏感度调成零，可以检验两条轨迹是否重合。
- [CCW 局部估计](https://shawn1eo.github.io/?lang=zh&demo=ccw#demo) 在归一化的价格与情境平面上选择近邻。点击左图可移动查询点，点击右图可切换样本量。数值来自同一批样本的不同长度前缀。条件均方根误差按固定的样本位置和独立需求扰动解析计算。
