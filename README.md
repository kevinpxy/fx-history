<div align="center">

<img src="./docs/icon.png" alt="汇见应用图标" width="96" height="96" />

# 汇见 · FX History

**随开随用的桌面汇率历史转换工具**

实时双向换算 · 1999 年起历史汇率回溯 · 36 国矢量圆形国旗 · 交互式走势刻尺 · 本地缓存离线可读

<p>
  <a href="https://github.com/kevinqpeng/fx-history/releases/latest">
    <img src="https://img.shields.io/github/v/release/kevinqpeng/fx-history?style=flat-square&color=965F10&label=Release" alt="Latest Release" />
  </a>
  <a href="https://github.com/kevinqpeng/fx-history/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-1C3B2F?style=flat-square" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/Electron-36-254B3C?style=flat-square&logo=electron&logoColor=white" alt="Electron 36" />
  <img src="https://img.shields.io/badge/React-19-1C3B2F?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-1C3B2F?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-1C3B2F?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/macOS-Apple_Silicon-965F10?style=flat-square&logo=apple&logoColor=white" alt="macOS Apple Silicon" />
  <img src="https://img.shields.io/badge/Windows-x64-965F10?style=flat-square" alt="Windows x64" />
</p>

<p>
  <a href="#下载安装">下载安装</a> ·
  <a href="#界面预览">界面预览</a> ·
  <a href="#核心特性">核心特性</a> ·
  <a href="#架构与数据源">架构与数据源</a> ·
  <a href="#快速开始">本地开发</a> ·
  <a href="#本地-api-接口">本地 API</a> ·
  <a href="./DESIGN.md">设计系统</a>
</p>

</div>

---

## 为什么做「汇见」

处理跨境账单、海外订阅、差旅报销或财务对账时，常常需要查某一历史日期的精准中间市场汇率，但浏览器里反复搜索和翻找历史表格既打断思路又依赖网络。「汇见」把**双向金额换算、历史日期回溯、走势刻尺与本地缓存**收束在一个紧凑的桌面窗口中，免 API Key、启动即算、弱网可用。

## 下载安装

前往 [GitHub Releases](https://github.com/kevinqpeng/fx-history/releases/latest) 直接下载最新安装包：

- **macOS (Apple Silicon / M1–M4)**：下载 `fx-history-1.0.0-mac-arm64.dmg`，双击打开并将 `汇见.app` 拖入「应用程序（Applications）」文件夹即可使用（已内嵌 Node.js 后端，无需额外环境）。
- **Windows (x64)**：下载 `fx-history-1.0.0-win-x64.exe`，双击运行安装向导，可自定义安装目录并创建桌面快捷方式（已内嵌 Node.js 后端，无需额外环境）。

> **首次打开安全提示说明**：本开源版本暂未购买 Apple 开发者公证与 Windows 商业代码签名证书。
>
> - **macOS**：采用本地 Ad-Hoc 签名。若从浏览器下载后首次打开提示「无法验证开发者」或「已损坏」，在终端执行以下命令清除下载隔离属性即可正常打开：
>
>   ```bash
>   xattr -cr /Applications/汇见.app
>   ```
>
> - **Windows**：若 Microsoft Defender SmartScreen 提示「Windows 已保护你的电脑」，点击弹窗中的「更多信息」→「仍要运行」即可完成安装。

## 界面预览

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/screenshots/live.png" alt="实时中间市场汇率换算" />
      <br />
      <sub><strong>今日最新报价</strong> · 双向实时同步与 30 日走势</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/screenshots/historical.png" alt="历史日期回溯与较今日涨跌幅对比" />
      <br />
      <sub><strong>历史日期回溯</strong> · 黄铜日期印章与较今日涨跌</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/screenshots/picker.png" alt="36 币种圆形国旗检索与常用置顶" />
      <br />
      <sub><strong>币种检索与置顶</strong> · 圆形矢量国旗与自定义收藏</sub>
    </td>
  </tr>
</table>

## 核心特性

| 能力 | 说明 |
| --- | --- |
| **双向实时换算** | 在「金额」或「换算为」任一侧输入金额即刻同步计算；中央互换键一键对调币种，全局等宽数字（`tabular-nums`）零抖动。 |
| **今日与历史回溯** | 内置「今日 / 7天前 / 30天前 / 1年前」快捷切换与中文年月下拉日历，支持 1999 年起主流币种历史查询。 |
| **休市日透明回退** | 查询周末或节假日时自动回退至最近有效交易日，并在日期栏清晰标明实际生效报价日，不伪造未发布数据。 |
| **实时/历史双态印章** | 深松绿顶栏在最新报价（松绿状态点）与历史模式（黄铜印章 + 较今日涨跌幅）之间一目了然，一键返回今日。 |
| **36 种币种与矢量国旗** | 离线打包 `flag-icons` 1:1 圆形矢量国旗，支持 ISO 代码、中文名、英文名模糊搜索与常用币种置顶持久化。 |
| **交互式走势刻尺** | 支持 30 日 / 90 日 / 1 年区间切换，展示最低、均值与最高值；支持鼠标点击或键盘 `←` `→` `Home` `End` 步进切日。 |
| **免 Key 双源 + 本地缓存** | Electron 主进程内嵌纯 Node.js HTTP 后端，历史报价长周期缓存、当日报价短周期刷新，离线时自动降级读取本地缓存。 |

## 架构与数据源

```mermaid
flowchart LR
  UI["React + shadcn/ui<br/>渲染进程"] <-->|"window.fxDesktop<br/>contextBridge"| Preload["Electron Preload<br/>contextIsolation"]
  UI <-->|"HTTP JSON<br/>127.0.0.1"| API["内嵌 Node.js 后端<br/>server/app.ts"]
  API <--> Cache["本地 JSON 原子缓存<br/>fx-cache.json"]
  API -->|"主流 ECB 币种<br/>1999 至今"| ECB["Frankfurter API<br/>欧洲央行参考汇率"]
  API -->|"扩展币种 / 容灾<br/>TWD · VND · AED 等"| CDN["Currency API<br/>jsDelivr / Pages 镜像"]
```

<details>
<summary><strong>查看内置 36 种币种与数据源路由策略</strong></summary>

- **欧洲央行主源（Frankfurter，支持 1999-01-04 至今）**：
  `USD` 美元、`CNY` 人民币、`EUR` 欧元、`JPY` 日元、`GBP` 英镑、`HKD` 港币、`AUD` 澳元、`CAD` 加元、`CHF` 瑞士法郎、`SGD` 新加坡元、`KRW` 韩元、`NZD` 新西兰元、`THB` 泰铢、`MYR` 马来西亚林吉特、`IDR` 印尼盾、`PHP` 菲律宾比索、`INR` 印度卢比、`SEK` 瑞典克朗、`NOK` 挪威克朗、`DKK` 丹麦克朗、`PLN` 波兰兹罗提、`CZK` 捷克克朗、`HUF` 匈牙利福林、`TRY` 土耳其里拉、`ZAR` 南非兰特、`BRL` 巴西雷亚尔、`MXN` 墨西哥比索、`ILS` 以色列新谢克尔、`RON` 罗马尼亚列伊、`ISK` 冰岛克朗。
- **全球扩展源（Currency API，支持 2024-03-02 至今，同时作为主源异常时的回退通道）**：
  `TWD` 新台币、`VND` 越南盾、`MOP` 澳门元、`AED` 阿联酋迪拉姆、`SAR` 沙特里亚尔、`RUB` 俄罗斯卢布。

</details>

## 技术栈

- **桌面壳体**：[Electron 36](https://www.electronjs.org/)（无额外外部运行时依赖，生产态自动注入 CSP 策略）
- **前端界面**：[React 19](https://react.dev/) · [TypeScript](https://www.typescriptlang.org/) · [Vite 6](https://vite.dev/) · [Tailwind CSS v4](https://tailwindcss.com/) · [shadcn/ui](https://ui.shadcn.com/)（Radix UI + `cmdk` + `react-day-picker`）
- **视觉资源**：[flag-icons](https://flagicons.lipis.dev/) 圆形矢量国旗 · [Lucide Icons](https://lucide.dev/) · 离线自托管 [Albert Sans Variable](https://fontsource.org/fonts/albert-sans)
- **后端与测试**：Node.js 原生 `node:http` / `node:fs` · [Vitest](https://vitest.dev/)

## 快速开始

### 环境要求

- Node.js `>= 20`（推荐 `22 LTS`）
- npm `>= 10`

### 安装与运行

```bash
# 1. 克隆仓库
git clone https://github.com/kevinqpeng/fx-history.git
cd fx-history

# 2. 安装依赖
npm install

# 3. 启动开发环境（Node 后端 + Vite 热更新 + Electron 桌面窗口）
npm run dev
```

### 常用命令

```bash
npm run typecheck   # 前后端与 Electron 全量 TypeScript 类型检查
npm test            # 运行 Node.js 汇率服务与 HTTP 接口单元测试
npm run build       # 构建前端静态资源与 Electron/Server 编译产物
npm start           # 构建并直接启动本地 Electron 桌面应用
npm run pack:mac    # 打包 macOS Apple Silicon (arm64) .app 与 .dmg
npm run pack:win    # 打包 Windows x64 NSIS 安装包 (.exe)
```

> **提示**：若本地 npm 配置了 `ignore-scripts` 或 `allowScripts` 导致 Electron 二进制未自动拉取，可手动执行 `node node_modules/electron/install.js` 完成安装。
>
> **本地缓存位置**：开发模式写入项目根目录 `.fx-cache.json`；打包后的 macOS 应用写入 `~/Library/Application Support/汇见/fx-cache.json`，Windows 应用写入 `%APPDATA%\汇见\fx-cache.json`。

## 本地 API 接口

内嵌 Node.js 后端对外提供简洁的无状态 JSON 接口（开发模式默认监听 `http://127.0.0.1:3847`，打包版自动绑定随机本地空闲端口）：

| 方法与路径 | 参数 | 返回说明 |
| --- | --- | --- |
| `GET /api/health` | — | 健康检查 `{ ok: true, service: "fx-history-api" }` |
| `GET /api/currencies` | — | 返回 36 种币种的 ISO 代码、中英文名、货币符号与国旗映射 |
| `GET /api/rate` | `from`, `to`, `date`（`latest` 或 `YYYY-MM-DD`） | 返回汇率、反向汇率、实际生效日、休市回退标记、较今日涨跌幅与缓存状态 |
| `GET /api/history` | `from`, `to`, `endDate`, `days`（`7`–`365`） | 返回按日期升序排列的历史点位及区间最低、最高、均值与涨跌幅 |

## 项目结构

```text
fx-history/
├── electron/                 # Electron 主进程（启动内嵌服务）与 preload 桥接
├── server/                   # 纯 Node.js 汇率聚合后端、缓存与单元测试
│   ├── app.ts                # HTTP REST 路由工厂
│   ├── fx-service.ts         # 双源调度、日期校验、休市日回退与统计计算
│   ├── cache-store.ts        # 原子写入 JSON 持久化缓存
│   ├── currencies.ts         # 36 种全球币种元数据目录
│   └── __tests__/            # Vitest 单元测试
├── src/                      # React + shadcn/ui 前端界面
│   ├── App.tsx               # 主换算壳体与双向状态同步
│   ├── index.css             # 北欧珐琅色板令牌、字形与动效
│   ├── components/           # 国旗、币种检索、日历选择、走势刻尺与 shadcn/ui
│   └── lib/                  # API 客户端与数值/日期纯函数
├── build/                    # 跨平台应用图标（icon.icns / icon.ico）与打包钩子
├── docs/                     # README 展示图标与高清界面截图
└── DESIGN.md                 # 完整设计系统规范与令牌说明
```

## 数据口径与免责声明

应用展示的汇率均为公开中间市场参考汇率（Mid-market Rate），不包含银行、发卡组织或汇款机构的买卖点差与手续费，仅供日常换算、旅行规划与账单对账参考。

## 致谢与协议

- 汇率数据源：[Frankfurter](https://frankfurter.dev/) · [fawazahmed0/exchange-api](https://github.com/fawazahmed0/exchange-api)
- UI 与图标：[shadcn/ui](https://ui.shadcn.com/) · [flag-icons](https://flagicons.lipis.dev/) · [Lucide](https://lucide.dev/) · [Albert Sans](https://github.com/usted/albert-sans)

本项目基于 [MIT License](./LICENSE) 开源，欢迎提 Issue 或 Pull Request。
