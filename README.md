# 研究项目主页模板

双击 index.html 即可查看。编辑 content.js 后保存并刷新浏览器。图片和四个轮播视频随项目提供。YouTube 主视频和论文、代码、数据集等外链需要联网。若 YouTube 限制本地文件播放，可使用本地 MP4，或在项目目录运行 python -m http.server 8000 并访问 http://localhost:8000 。

## 替换内容

| content.js 字段 | 用途 |
| --- | --- |
| lang、pageTitle、title、venue | 页面语言、标签页标题、论文标题、会议或期刊。title 中的 <br> 控制换行 |
| home、menuLabel、navigationLabel、navigation | 首页图标链接、菜单名称与下拉链接 |
| authors、authorNote、affiliations、logos、groupLogo | 作者姓名与主页、上标、机构信息、可点击的标志与宽度 |
| resources | 每个子数组对应一行资源按钮，可改 label、url 和 Font Awesome 图标类名 |
| videos | 轮播视频列表，每项填写 src 和 label，可选 poster 封面路径 |
| 各 Heading 字段、abstractHtml、evaluationHtml、fundingHtml、footerHtml | 栏目标题、支持段落和链接的富文本 |
| mainVideo | type 填 embed 时使用视频平台的嵌入地址，填 file 时使用本地 MP4 |
| charts | 评估图表，按数组顺序展示 |
| comparisons | 每组填写 left、right 两张图的路径，以及 leftLabel、rightLabel。列表前半部分位于左栏 |
| citation、fundingLogo、references、footerLinks | 引用、资助标志、参考文献与页脚图标链接 |

将自己的图片放入 content/images/，视频放入 content/videos/。配置中的路径从 index.html 所在目录开始，目录分隔符使用 /。作者、按钮、视频和对比项均可复制一项来增加，或删除一项来减少。对比图应使用相同视角和宽高比，以保持分界处对齐。富文本字段可使用 HTML，请仅填入自己信任的内容。

例如，将 mainVideo 改成以下对象即可播放本地演示视频：

    { "type": "file", "src": "content/videos/demo.mp4", "label": "项目演示" }

## 操作

视频卡片支持播放、暂停、进度调整和全屏。轮播通过箭头、分页圆点或触屏横滑切换。移动鼠标或在触屏上横拖即可调整每组图像的对比分界线。按 Tab 聚焦分界线后，可以用方向键微调。

index.html 保存栏目结构，app.js 负责内容渲染与交互。自定义样式放在 static/css/template.css。部署时将整个项目目录原样上传至支持静态文件的服务器。

## 示例来源

示例论文资料、图片、视频及页面视觉设计来自 [3D Gaussian Splatting 项目主页](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/)。该页面致谢 [Nerfies 模板](https://nerfies.github.io/)。本项目保留 Bulma、Bulma Carousel、Font Awesome 和 Jost 等原有展示组件与字体。发布自己的论文主页前，请更新署名、素材和下载链接。
