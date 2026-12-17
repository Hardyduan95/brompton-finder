# 2026-12-17 本机验收

Playwright，路径 /brompton-finder/，独立无头浏览器。首次桌面测试检测到 favicon 404，添加内联图标后全量复测通过。

|环境|结果|
|---|---|
|Google Chrome 桌面版|通过|
|Chromium Pixel 5 模拟|通过|
|WebKit iPhone 13 模拟|通过|

三端真实点击下一步走完 31 页，检查漏答提示、跨阶段返回修改、刷新恢复、排名、尺寸、完整 TXT 下载内容、重新计算、重置及页面宽度。逐张解码 23 张图。未捕获 JS 异常、控制台错误或 HTTP 错误。Chrome 和 Chromium 读取真实剪贴板对比导出文本。三端用模拟 Web Share 接口检查传参，禁用分享与剪贴板接口验证手动复制。未使用实体 iPhone 或向外发送报告。

在浏览器中替换问卷答案调用同一评分函数做五组场景回归。极轻偏好首位 T 7.45 kg，低预算首位 A £999，长途颠簸偏好首位 G 14.8 kg。强制助力只返回电动车，拒绝助力只返回普通车。各场景得分均在 0–100 范围。以下保留运行输出，数组依次为首选系列、起重、存在预算内选择、分数有效、全电动、全非电动。

线上复测通过。2026-12-17，提交 a44608b，Actions 50179728861。https://hardyduan95.github.io/brompton-finder/ 返回 HTTP 200，响应与 index.html 逐字节一致。上述三个环境在正式网址并行通过相同用例。旧版零按钮问题已修复。

```
/tmp/ch/opt/google/chrome/chrome [
  [ 'T', 7.45, true, true, false, false ],
  [ 'A', 11.5, true, true, false, false ],
  [ 'G', 14.8, true, true, false, false ],
  [ 'C', 17.9, false, true, true, false ],
  [ 'A', 11.5, true, true, false, true ]
]
PASS /tmp/ch/opt/google/chrome/chrome undefined
/usr/bin/chromium [
  [ 'T', 7.45, true, true, false, false ],
  [ 'A', 11.5, true, true, false, false ],
  [ 'G', 14.8, true, true, false, false ],
  [ 'C', 17.9, false, true, true, false ],
  [ 'A', 11.5, true, true, false, true ]
]
PASS /usr/bin/chromium { width: 393, height: 727 }
/tmp/wk/pw_run.sh [
  [ 'T', 7.45, true, true, false, false ],
  [ 'A', 11.5, true, true, false, false ],
  [ 'G', 14.8, true, true, false, false ],
  [ 'C', 17.9, false, true, true, false ],
  [ 'A', 11.5, true, true, false, true ]
]
PASS /tmp/wk/pw_run.sh { width: 390, height: 664 }
```
