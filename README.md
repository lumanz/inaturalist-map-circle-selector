# inaturalist-map-circle-selector
A userscript for iNaturalist that lets you search observations within a circular area. Enter coordinates &amp; radius, read from URL, paste from clipboard. Supports Tampermonkey/Greasemonkey. 
# iNaturalist Map Circle Selector

<p align="center">
  <strong>🌐 English | <a href="#中文文档">中文</a></strong>
</p>

---

A userscript that lets you search iNaturalist observations within a circular area by entering coordinates and radius. Works with Tampermonkey, Greasemonkey, Violentmonkey, etc.

## Features

- 📍 **Read coordinates from URL** — auto-detect lat/lng/radius from the current page URL, bounding box, or Leaflet hash
- 📋 **Paste from clipboard** — parse coordinates in various formats (`44.33, 128.48`, `lat=44.33&lng=128.48`)
- 🌐 **Bilingual UI** — Chinese / English, auto-detected from browser language, toggle anytime
- ⌨️ **Keyboard shortcut** — `Ctrl+Shift+C` to open/close
- 🎯 **Quick radius presets** — 50 / 100 / 250 / 500 / 1000 / 2000 km
- ✅ iNaturalist officially supports circle search via `lat`, `lng`, `radius` URL parameters

## Install

1. Install a userscript manager: [Tampermonkey](https://www.tampermonkey.net/) (recommended), [Greasemonkey](https://www.greasespot.net/), or [Violentmonkey](https://violentmonkey.github.io/)
2. **[Click here to install](../../raw/main/in.js)** *(update link after publishing)*
3. Visit [iNaturalist Observations](https://www.inaturalist.org/observations) — you'll see a 🎯 button in the bottom-right corner

## Usage

1. Pan the iNaturalist map to your target area
2. Click the 🎯 button to open the selector panel
3. Click **Read from URL** (📍) to grab the current map center coordinates
4. Set a radius (or pick a preset)
5. Click **Go to circle area** (🚀)

## How It Works

iNaturalist natively supports circular search via URL parameters:
```
https://www.inaturalist.org/observations?lat=35.6&lng=139.7&radius=500
```
This script simply provides a convenient UI to construct such URLs.

## License

[MIT](LICENSE)

---

<a name="中文文档"></a>

# iNaturalist 圆形区域选择器

一个油猴脚本，通过输入坐标和半径，在 iNaturalist 上按圆形区域搜索观察记录。支持 Tampermonkey、Greasemonkey、Violentmonkey 等。

## 功能

- 📍 **从 URL 读取坐标** — 自动从当前页面 URL、边界框或 Leaflet hash 中读取经纬度和半径
- 📋 **从剪贴板粘贴** — 支持多种坐标格式（`44.33, 128.48`、`lat=44.33&lng=128.48` 等）
- 🌐 **中英双语界面** — 根据浏览器语言自动切换，也可手动切换
- ⌨️ **快捷键** — `Ctrl+Shift+C` 打开/关闭面板
- 🎯 **半径预设** — 一键选择 50 / 100 / 250 / 500 / 1000 / 2000 km
- ✅ iNaturalist 原生支持通过 `lat`、`lng`、`radius` URL 参数进行圆形搜索

## 安装

1. 安装油猴扩展：推荐 [Tampermonkey](https://www.tampermonkey.net/)，也可用 [Greasemonkey](https://www.greasespot.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)
2. **[点此安装脚本](../../raw/main/in.js)** *(发布后更新链接)*
3. 打开 [iNaturalist 观察页面](https://www.inaturalist.org/observations)，右下角会出现 🎯 按钮

## 使用方法

1. 在 iNaturalist 地图上拖动到目标位置
2. 点击 🎯 按钮打开选择面板
3. 点击「从URL读取坐标」(📍) 获取当前地图中心
4. 设置半径（或点击预设值）
5. 点击「跳转到圆形区域」(🚀)

## 工作原理

iNaturalist 原生支持通过 URL 参数进行圆形搜索：
```
https://www.inaturalist.org/observations?lat=35.6&lng=139.7&radius=500
```
本脚本只是提供了一个方便的界面来构造这类 URL。

## 许可证

[MIT](LICENSE)
