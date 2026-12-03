---
name: 汇见 · FX History Converter
description: 北欧珐琅海关铭牌风格的桌面汇率历史转换器设计系统。
colors:
  baltic-pine: "#1C3B2F"
  baltic-pine-hover: "#254B3C"
  birch-ground: "#F3F1EA"
  paper-surface: "#FFFFFF"
  birch-subtle: "#EAE6DA"
  ruler-summary-surface: "#FAF8F3"
  ink-primary: "#15251E"
  ink-secondary: "#43554C"
  ink-muted: "#53635A"
  enamel-ink: "#F7F5EE"
  enamel-ink-muted: "#B6CCC0"
  border-subtle: "#DCD7CA"
  border-strong: "#C6C0B0"
  brass-stamp: "#E9B95B"
  brass-stamp-ink: "#1D1405"
  ochre-active: "#965F10"
  ochre-active-ink: "#FFFDF8"
  ochre-notice-text: "#835108"
  ochre-notice-bg: "#FBF3E2"
  ochre-notice-border: "#E5CD98"
  delta-positive: "#176B45"
  delta-positive-on-dark: "#7EE0AE"
  delta-negative: "#B83B28"
  delta-negative-on-dark: "#F8B4A6"
typography:
  display:
    fontFamily: "Albert Sans Variable, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\" 1"
  headline:
    fontFamily: "Albert Sans Variable, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\" 1"
  title:
    fontFamily: "Albert Sans Variable, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "normal"
  body:
    fontFamily: "Albert Sans Variable, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Albert Sans Variable, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.01em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "20px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.baltic-pine}"
    textColor: "{colors.enamel-ink}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  button-primary-hover:
    backgroundColor: "{colors.baltic-pine-hover}"
  chip-pinned:
    backgroundColor: "{colors.birch-subtle}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  chip-pinned-active:
    backgroundColor: "{colors.baltic-pine}"
    textColor: "{colors.enamel-ink}"
  stamp-historical:
    backgroundColor: "{colors.brass-stamp}"
    textColor: "{colors.brass-stamp-ink}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  preset-historical-active:
    backgroundColor: "{colors.ochre-active}"
    textColor: "{colors.ochre-active-ink}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  input-bay:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    padding: "10px 16px 14px"
---

# Design System: 汇见 · FX History Converter

## Overview

**Creative North Star: "Nordic Enamel Passport & Border Desk（北欧珐琅海关铭牌）"**

汇见面向高频桌面汇率对账与历史换算场景，采用清晰冷静的北欧公共标识与通关铭牌质感。顶栏以深松林绿珐琅色域承载中间市场汇率主读数与日期状态印章，主体工作区以微暖桦木底面配纯白换算舱和单像素实义标尺，让用户与账单或表格并排使用时无需额外视觉解码即可完成输入、比对与日期切换。

本系统明确拒绝通用白底灰框卡片嵌套、暗黑金融终端霓虹装饰与无信息装饰灰。所有视觉层级由平涂色域分界、严格等宽数字比例和精准 1px 描边建立。

**Key Characteristics:**
- 深松林绿珐琅顶栏与微暖桦木工作区形成明确双域结构。
- 实时模式（松绿活态点）与历史模式（深底黄铜印章 / 浅底焙赭按钮）一眼区分。
- 全界面数字、日期与区间均值统一启用 `tabular-nums`，切换日期或输入金额不抖动。
- 每个币种固定绑定官方矢量圆形国旗，离线可用且零位图失真。

## Colors

色板以深松绿壳体、微暖桦木底面和黄铜焙赭历史状态色构成克制的三段语义体系。

### Primary
- **Baltic Pine** (`baltic-pine`): 顶部汇率壳体、选中币种胶囊、中央互换圆钮、焦点描边及走势折线主色。
- **Baltic Pine Hover** (`baltic-pine-hover`): 主按钮、互换圆钮悬停反馈色。

### Secondary
- **Brass Stamp** (`brass-stamp` / `brass-stamp-ink`): 仅用于深松绿顶栏上的历史日期印章胶囊与走势图当前锚点圆心，保证深底高对比度。
- **Burnished Ochre** (`ochre-active` / `ochre-active-ink`): 用于浅色工作区中的历史快捷日期激活态（如「7天前」）、走势刻尺垂直准线与焦点刻度线。
- **Ochre Notice** (`ochre-notice-bg` / `ochre-notice-text` / `ochre-notice-border`): 用于周末或休市日自动回退最近交易日时的内联说明条。

### Tertiary
- **Delta Positive / Negative** (`delta-positive-on-dark` / `delta-negative-on-dark` 与浅底对应色): 仅用于历史报价相对今日的涨跌百分比，不用于装饰性徽章。

### Neutral
- **Birch Ground** (`birch-ground`): 窗口主体工作底面。
- **Paper Surface** (`paper-surface`): 双向换算舱、日期选择栏、走势刻尺画布与弹出面板底色。
- **Birch Subtle** (`birch-subtle`): 未选中置顶币种胶囊与轻量标签底色。
- **Ink Primary / Secondary / Muted** (`ink-primary` / `ink-secondary` / `ink-muted`): 主金额数字、字段标签与次级说明文字，所有文本在浅底均满足 WCAG AA `≥4.5:1` 对比度。
- **Border Subtle / Strong** (`border-subtle` / `border-strong`): 区块细分隔线与控件常态描边。

### Named Rules
**The Dual-Mode Stamp Rule.** 实时状态只使用松绿系（`baltic-pine` / `delta-positive-on-dark`），历史回溯状态只使用黄铜/焙赭系（`brass-stamp` / `ochre-active`），两种状态色永不混用在同一控件上。

**The Tinted Secondary Rule.** 深松绿壳体上的次级文案使用带松绿色相的 `enamel-ink-muted`，绝不使用中性灰。

## Typography

**Display & Numeral Font:** `Albert Sans Variable`（本地自托管 WOFF2）
**Body & CJK Font:** `Albert Sans Variable` 回退 `PingFang SC` / `Hiragino Sans GB` / `Microsoft YaHei`

**Character:** 丹麦几何无衬线拉丁与数字字形搭配中文黑体，数字干脆利落、等宽对齐，契合桌面精密测量工具定位。

### Hierarchy
- **Display** (`700`, `28px`, `1.0`, `-0.02em`): 双向金额输入框主数值，强制 `tabular-nums`。
- **Headline** (`700`, `26px`, `1.2`, `-0.02em`): 顶栏中间市场汇率主读数（`1 USD = 6.6605 CNY`），强制左右对称无重复货币前缀。
- **Title** (`600`, `15px`, `1.35`): 日期选择栏当前日期与币种触发器三字母 ISO 代码。
- **Body** (`500`, `14px`, `1.5`): 币种检索列表与提示说明正文。
- **Label** (`600`, `12px`, `1.3`): 输入舱内标签、置顶胶囊、快捷日期按钮与走势刻度读数。

### Named Rules
**The Tabular Lock Rule.** 凡包含汇率、金额、百分比或日期的元素一律启用 `font-variant-numeric: tabular-nums`，确保实时换算与键盘步进历史日期时零横向跳动。

## Layout

应用采用紧凑单列桌面窗格（默认 `560 × 820`，最小 `420 × 660`），内容最大宽度 `560px` 居中排布，窄屏（`390px`）下左右内边距由 `24px` 收束为 `16px`。自上而下依次为：全宽深松绿汇率顶栏、可自动换行的置顶币种胶囊条、双层双向输入舱（内置标签、居中互换圆钮）、历史日期选择条、以单像素水平线分隔的历史走势刻尺，以及底栏生效日期说明。

## Elevation & Depth

本系统采用「平面边界优先」的层级策略：默认界面无扩散阴影，依靠深浅色域与清晰的 `1px` / `1.5px` 实线边界区分层级。弹出层（币种检索框、日历选择器）通过 `1.5px` 深松绿实线描边与底层清晰隔离，避免「1px 细边框叠加大模糊阴影」的幽灵卡片感。

### Named Rules
**The Single-Elevation Rule.** 每个容器仅声明一次层级手段（边界或色域），严禁对同一面板同时叠加描边与弥散大阴影。

## Shapes

输入舱、日期条与走势面板统一采用 `12px` 圆角（`lg`），币种下拉按钮与表单项采用 `8px`（`md`），快捷日期与走势区间按钮采用 `6px`（`sm`），置顶币种胶囊、状态印章、圆形国旗及中央互换圆钮采用全圆（`full`）。浏览器原生选区、输入光标、焦点环与滚动条全部取自松绿与桦木色板。

## Components

### Buttons & Swap Trigger
中央互换按钮为 `40px` 全圆深松绿实心按钮，外圈带 `3px` 桦木底色切边环，精确居中于两个换算舱接缝处；点击时图标以 `cubic-bezier(0.16, 1, 0.3, 1)` 旋转 `180°`。

### Input Bays
「金额」与「换算为」各自为独立纯白圆角舱，标签与币种中文名内嵌在舱体顶部，下方左为货币符号与 `28px` 等宽输入框，右为带 `28px` 圆形国旗的币种选择器。激活侧切换为 `baltic-pine` 描边配 `2px` 低透明松绿焦点环。

### Pinned Currency Chips
常用币种以自动换行的胶囊队列呈现，每个胶囊左侧带 `16px` 圆形矢量国旗，点击直接切换当前激活侧币种；在币种下拉面板中可通过图钉按钮自定义增删置顶项。

### Date-Stamp Rate Ribbon & Trend Ruler
顶栏状态印章在「最新报价」与「历史日期」间切换时采用 `280ms` 指数缓出 settle 动效。底部走势刻尺自带基线日刻度与周主刻度，支持指针悬停/点击及完整键盘操作（`role="slider"`、`ArrowLeft` / `ArrowRight` / `Home` / `End` / `Enter`），切换日期时黄铜准线以 `260ms` 指数缓出平滑移动。

## Do's and Don'ts

### Do:
- **Do** 始终为每个币种渲染自包含的圆形矢量国旗（`flag-icons/flags/1x1/*.svg`），保持视觉辨识一致。
- **Do** 在周末或节假日历史查询触发回退时，明确展示实际生效交易日提示条。
- **Do** 为所有可交互数据面板（含走势刻尺）提供键盘导航与可见 `:focus-visible` 焦点环。

### Don't:
- **Don't** 在卡片内部再嵌套圆角卡片，或为弹窗同时叠加细描边与大模糊阴影。
- **Don't** 在主汇率标题左侧重复添加货币符号前缀（避免出现 `HK$1 HKD` 等冗余表达）。
- **Don't** 使用系统 emoji 替代图标或国旗，也不要在非历史状态下使用黄铜/焙赭强调色。
