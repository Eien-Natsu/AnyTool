# Any Convert

无需登录的浏览器本地文件转换器。基于 [@hushvert/engine](https://github.com/hushvert/engine) 和它使用的开源转换工具；文件在本机处理，首次使用会下载相应引擎。

当前支持部分图片、音视频、PDF、数据及压缩文件转换，具体转换组合以应用为准。GIF 动画、Office 转 PDF、CAD、字体和电子书等尚未实现，尚未达到 CloudConvert 的完整覆盖。音视频转换和大文件受设备性能、内存和浏览器限制。

```sh
npm ci
npm run build
npm run dev
```

生产构建通过 GitHub Actions 部署到 GitHub Pages。`scripts/assets.js` 从依赖中复制运行时资源；请参考上游引擎的第三方许可证及 FFmpeg 许可证。
