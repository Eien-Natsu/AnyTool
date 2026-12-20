# AnyTool

浏览器本地工具集合，无需登录。

- **AnyConvert**：图片、音视频、PDF、表格等部分格式转换。并未覆盖 CloudConvert 的全部格式；已知缺口见 [覆盖情况](docs/coverage.md)。
- **AnyViewer**：查看 PDF、DOCX、电子表格、Markdown、代码、图片、音视频和 ZIP 文件列表。代码使用 highlight.js 高亮；媒体元数据由 MediaInfo 和 exifr 读取。媒体播放取决于浏览器支持的编码。DOCX 和表格的显示效果可能与原应用不同。

文件在浏览器中处理，首次使用某些功能时会按需下载相关引擎。查看器不支持的二进制格式会提示无法打开。

## 开发

```sh
npm ci
npm run dev:convert
npm run dev:viewer
npm run build
```

`apps/convert` 和 `apps/viewer` 是 npm workspace。推送 main 后 GitHub Actions 构建并部署到 GitHub Pages。
