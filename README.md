# BiliFocus · B站专注模式

一个只做一件事的 Edge 扩展：**把 B 站收拾成「搜索 + 收藏夹」**。

打开 bilibili.com 不再进入推荐信息流，而是落在一个只有搜索框和收藏夹入口的专注页。

![专注页（浅色）](docs/focus-light.png)

<details>
<summary>深色模式</summary>

![专注页（深色）](docs/focus-dark.png)

</details>

## 它做了什么

| 层 | 手段 | 效果 |
|---|---|---|
| 入口 | `declarativeNetRequest` 重定向 | 首页、动态首页、热门、频道 → 专注页 |
| 数据 | 请求拦截 | 首页推荐、视频相关推荐、排行榜接口不再返回数据 |
| 页面 | content script 注入 CSS | 播放页右侧推荐栏、播放结束推荐浮层不显示 |
| 状态 | `document_start` 改写 localStorage | 自动连播关闭，看完不跳下一个 |

---

## 安装（30 秒）

1. 打开 Edge，地址栏输入 `edge://extensions/`
2. 打开左下角 **开发人员模式**
3. 点 **加载解压缩的扩展**，选择本仓库根目录（含 `manifest.json` 的那个文件夹）
4. 安装完成会自动打开专注页；以后点工具栏里的扩展图标也能回到它

加载后扩展 ID 固定为 `cclpmplgkanblfmlebkclackpefppgfb`（manifest 里内置了 key），
专注页地址就是：

```
chrome-extension://cclpmplgkanblfmlebkclackpefppgfb/focus.html
```

> 建议把 Edge 的「启动时」页面设为这个地址，从启动到进入学习状态中间不经过任何推荐。
>
> 小提示：加载后可以在工具栏「扩展」菜单里把 BiliFocus 固定到地址栏右侧，点图标随时回到专注页。

### 实测结果（Edge 158.0.4370.45）

| 场景 | 实测 |
|---|---|
| `bilibili.com/`（含 `?spm_id_from=...`） | 跳到专注页 ✅ |
| `bilibili.com/index.html` | 跳到专注页 ✅ |
| `t.bilibili.com/`（动态首页） | 跳到专注页 ✅ |
| `bilibili.com/v/popular/*`（热门/排行） | 跳到专注页 ✅ |
| `bilibili.com/v/channel/*` | 跳到专注页 ✅ |
| `search.bilibili.com/all?keyword=...` | 正常出结果 ✅ |
| `space.bilibili.com/<UID>/favlist` | 正常打开收藏夹 ✅ |
| 视频页 | 播放、弹幕、评论、收藏按钮都在；右侧推荐栏 `display:none`；自动连播开关被写成 `close` ✅ |
| 单条动态链接 `t.bilibili.com/2` | 不拦截（按 B 站自身逻辑跳 404），不影响分享链接 |

## 用起来是什么样

| 你在 B 站做什么 | 结果 |
|---|---|
| 打开首页 / 首页 Tab | 跳到专注页 |
| 打开动态页 `t.bilibili.com` 首页 | 跳到专注页（单条动态链接仍可正常打开） |
| 打开热门、排行榜、频道页 | 跳到专注页 |
| 搜索 | 正常，直达搜索结果 |
| 打开收藏夹 | 正常，含「播放全部」 |
| 播放视频 | 正常，弹幕、评论、收藏按钮都在 |
| 看完一个视频 | 不出现推荐浮层，不会自动连播下一个 |
| 视频页右侧 | 相关推荐整栏不显示 |

专注页上：

- 搜索框支持关键词、`BV1xxxxxxxxx` 号、`av` 号，粘贴 B 站链接也行
- 「我的收藏夹」按钮直达你的收藏夹（默认自动读取登录账号 UID）
- 按 `/` 直接聚焦搜索框，`Esc` 清空

## 权限说明

| 权限 | 用途 |
|---|---|
| `declarativeNetRequest` | 重定向首页/动态/热门，拦截推荐接口。规则全部在 `rules.json`，可自行查看 |
| `cookies` | 只读取 `DedeUserID` 这一条（你的 UID），用于拼出收藏夹地址；不读取 SESSDATA，不发送到任何服务器 |
| `storage` | 在本机保存你的收藏夹地址 |

扩展不联网、不上传任何数据；所有逻辑都在本地。

## 常见调整

- **想改成某个具体收藏夹**：`edge://extensions` → 本扩展 → 详情 → 扩展选项（或专注页右下角「设置」）→ 粘贴 `https://space.bilibili.com/<UID>/favlist?fid=<收藏夹ID>`
- **想临时恢复 B 站原样**：`edge://extensions` 里关掉本扩展的开关即可，所有规则立即失效，无需卸载
- **B 站改版导致某处推荐又出现**：开 issue 说明出问题的页面地址，我按实际结构补规则

## 隐私与免责

- 扩展不发起任何网络请求，不上传、不收集任何数据；规则与设置全部留在本机。
- 唯一读取的个人数据是 `DedeUserID` 这一条 Cookie（你的数字 UID），只用于拼收藏夹链接；不碰登录凭证 `SESSDATA`。
- 与哔哩哔哩官方无关，仅供个人学习与自用。它只修改本机浏览器的渲染与请求，不下载、不转发任何站内内容。

## License

[MIT](LICENSE)

## 已知边界

- 只作用于 Edge 桌面版；手机 App、其他浏览器不受影响
- 只对启用了本扩展的浏览器配置文件生效（Edge 多配置文件 / InPrivate 窗口需各自启用）
- 不阻止你手动输入收藏夹链接——这是设计目标，不是漏洞
- 依赖 B 站现有的页面结构与接口；大改版后可能需要小修一次

## 文件结构

```
bili-focus/
├─ manifest.json        MV3 清单
├─ rules.json           DNR 规则：重定向 + 接口拦截
├─ background.js        安装时打开专注页 / 图标点击
├─ focus.html           ← 专注页
├─ focus.css
├─ focus.js
├─ fav-url.js           收藏夹地址解析（共用）
├─ settings.html        设置页
├─ settings.js
├─ content/
│  ├─ hide.css          播放页 / 首页推荐位隐藏
│  └─ autoplay.js       关闭自动连播
├─ icons/               扩展图标
└─ docs/                README 截图
```
