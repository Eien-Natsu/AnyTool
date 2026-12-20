# AnyTool

浏览器本地工具集合，无需登录。

- **AnyConvert**：图片、音视频、PDF、表格等部分格式转换。并未覆盖 CloudConvert 的全部格式；已知缺口见 [覆盖情况](docs/coverage.md)。
- **AnyViewer**：查看 PDF、DOCX、电子表格、Markdown、代码、图片、音视频和 ZIP 文件列表。代码使用 highlight.js 高亮；图片生成参数和媒体元数据由 ExifReader 和 MediaInfo 读取。媒体播放取决于浏览器支持的编码。DOCX 和表格的显示效果可能与原应用不同。
- **AnyEditor**：通过 Filerobot 编辑图片；通过 WaveSurfer 选区裁剪音视频，并使用 FFmpeg 导出。暂不支持多轨、拼接或全部媒体格式。

文件在浏览器中处理，首次使用某些功能时会按需下载相关引擎。查看器不支持的二进制格式会提示无法打开。

## 开发

```sh
npm ci
npm run dev:convert
npm run dev:viewer
npm run dev:editor
npm run build
```

`apps/convert`、`apps/viewer` 和 `apps/editor` 是 npm workspace。推送 main 后 GitHub Actions 构建并部署到 GitHub Pages。

浏览器回归检查：构建后以 `http://127.0.0.1:5180/AnyTool/` 提供站点，运行 `node tests/browser.mjs`。可通过 `TEST_BASE_URL` 和 `PLAYWRIGHT_EXECUTABLE_PATH` 指定地址和浏览器。
