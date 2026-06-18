# Stellar Memories 3D Album

人机交互式 3D 宇宙相册 Web MVP，基于 React + Vite + Three.js / React Three Fiber + MediaPipe Hands 接口实现。

## 运行

Windows 上可以直接双击或在 PowerShell 里运行：

```powershell
.\start-dev.cmd
```

脚本会优先使用系统里的 `npm` 或 `pnpm`。如果当前电脑没有安装 Node.js，它会尝试使用 Codex 桌面环境自带的 Node.js。启动后打开：

```text
http://127.0.0.1:5173/
```

如果你的电脑已经安装了 Node.js/npm，也可以使用标准命令：

```bash
npm install
npm run dev
```

打开终端输出里的本地地址，默认类似：

```text
http://127.0.0.1:5173/
```

如果当前环境没有系统 npm，也可以用 pnpm：

```bash
pnpm install
pnpm dev
```

## 功能

- 3D 宇宙空间首页：深色星空、星云、发光粒子、空间环线。
- 默认是星群浏览模式，不再固定打开中央主照片。
- 多张照片像记忆星球一样随机散布在宇宙背景中。
- 点击某一张照片后，才进入选中放大查看模式。
- 照片按原图比例展示，不强制裁成统一比例。
- 每张照片和缩略图都支持删除。
- 底部缩略图栏可显示/隐藏，可点击切换选中照片。
- 支持上传多张本地图片，图片存放在浏览器内存中。
- 支持键盘备用交互：
  - `ArrowRight` 下一张
  - `ArrowLeft` 上一张
  - `Enter` 选中当前照片
  - `+` 在缩略图宇宙中前进
  - `-` 在缩略图宇宙中后退
  - `T` 显示/隐藏缩略图
  - `Backspace` 返回星群浏览
  - `Esc` 退出当前模式
  - `Delete` 删除选中照片
- 右侧手势识别状态面板：
  - 摄像头画面区域
  - 手指关节点和骨架线条叠加层
  - 当前识别手势
  - 操作提示
  - 9 个模拟手势按钮
- 集成 MediaPipe Hands 接口；摄像头权限不可用时自动进入演示/模拟模式。

## 手势映射

- 缩略图墙模式：
  - 单指移动：旋转 3D 缩略图墙，并留下短光迹。
  - 单指轨迹扫过照片星球：高亮当前照片。
  - 握拳保持约 1 秒：选中当前照片星球并进入主视图。
  - 张开手掌推向摄像头：在宇宙中前进。
  - 张开手掌往回收：在宇宙中后退。
- 主视图模式：
  - 单指移动：旋转当前放大的照片。
  - 张开手掌左右挥手：上一张 / 下一张。
  - 握拳保持约 1 秒：退出当前主视图。

## 主要结构

```text
src/
  App.jsx
  main.jsx
  styles.css
  components/
    GesturePanel.jsx
    PhotoConstellation.jsx
    SpaceParticles.jsx
    ThumbnailRail.jsx
    UniverseScene.jsx
  hooks/
    useGestureControls.js
  utils.js
```

## 下一步优化

- 将 MediaPipe 模型资源本地化，减少 CDN 依赖。
- 增加真实手势阈值校准 UI。
- 支持拖拽上传、照片标题编辑和本地持久化。
- 给 3D 卡片加入轨道动画、景深和点击转场。
