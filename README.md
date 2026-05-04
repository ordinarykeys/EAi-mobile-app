# EAiCoding Android App

<p align="center">
  <img src="./assets/star-note.svg" width="100%" alt="开源不易，觉得项目有帮助的话，记得点个 Star。" />
</p>

EAiCoding Android App 是桌面端 EAiCoding 的手机 companion app。它不单独提供 AI 能力，也不连接外网服务器，而是通过扫码连接同一局域网内的 EAiCoding 桌面端，让用户可以在手机上继续对话、查看易语言代码和处理过程。

App 基于 Expo、React Native 和 TypeScript 构建，目前主要面向 Android。

## 功能特性

- 扫码连接桌面端手机模式。
- 在手机上继续发送 AI 对话消息。
- 查看桌面端当前会话消息。
- 查看桌面端提取或生成的易语言代码。
- 查看 Agent 处理过程。
- 切换已有会话。
- 新建会话。
- 自动保存上一次扫码连接信息。
- 输入框适配手机键盘。
- Android 返回键逻辑：子页面返回聊天页，聊天页二次返回退出。

## 工作方式

App 本身不保存模型配置，也不直接调用模型接口。所有 AI 请求仍由桌面端负责。

连接流程：

```text
桌面端开启手机模式
  -> 桌面端生成局域网二维码
  -> App 扫码读取地址和 token
  -> App 轮询桌面端状态
  -> App 发送用户动作到桌面端
  -> 桌面端执行 AI / 工具流程
  -> App 展示最新会话快照
```

桌面端桥接接口：

- `GET /api/state?token=...` 获取当前会话快照
- `POST /api/actions?token=...` 发送用户动作

当前动作类型：

- `send_message`：发送消息
- `set_active_session`：切换会话
- `new_session`：新建会话

## 技术栈

- Expo 54
- React Native 0.81
- React 19
- TypeScript
- expo-camera
- expo-haptics
- expo-clipboard
- react-native-safe-area-context
- @expo/vector-icons
- AsyncStorage

## 目录结构

```text
mobile-app/
  App.tsx                    应用入口
  app.json                   Expo 应用配置
  src/
    MobileAgentApp.tsx       主界面和交互逻辑
    bridge.ts                桌面端桥接请求
    storage.ts               本地连接配置保存
    theme.ts                 主题样式
    types.ts                 数据类型
    components/
      ChatTab.tsx            对话页
      CodeTab.tsx            代码页
      StepsTab.tsx           处理过程页
      SessionsTab.tsx        会话页
      QrConnectScreen.tsx    扫码连接页
  android/                   原生 Android 工程
  assets/                    图标和启动图
```

## 环境要求

- Node.js 20 或更高版本
- Android Studio
- Android SDK
- JDK 17，推荐使用 Android Studio 自带 JBR
- 一台 Android 真机或模拟器

常见 Windows 环境变量示例：

```powershell
$env:JAVA_HOME="E:\Android\Android Studio\jbr"
$env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT=$env:ANDROID_HOME
$env:Path="$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:Path"
```

如果已经把这些变量永久写入系统环境变量，新的 PowerShell 窗口中可以直接运行：

```powershell
java -version
adb version
```

## 开发运行

安装依赖：

```powershell
cd D:\pingfan\Downloads\eaicoding\mobile-app
npm install
```

启动 Expo：

```powershell
npm run start
```

运行到 Android 设备：

```powershell
npm run android
```

类型检查：

```powershell
npm run typecheck
```

查看 Expo 配置：

```powershell
npx expo config --type public
```

## USB 真机调试

1. 手机打开开发者选项。
2. 开启 USB 调试。
3. 用 USB 连接电脑。
4. 手机上确认调试授权。
5. 检查设备是否识别：

```powershell
adb devices
```

看到 `device` 状态后运行：

```powershell
cd D:\pingfan\Downloads\eaicoding\mobile-app
npm run android
```

## 生成 APK

Debug 包：

```powershell
cd D:\pingfan\Downloads\eaicoding\mobile-app\android
.\gradlew.bat :app:assembleDebug
```

输出路径：

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

Release 包：

```powershell
cd D:\pingfan\Downloads\eaicoding\mobile-app\android
.\gradlew.bat :app:assembleRelease
```

输出路径：

```text
android\app\build\outputs\apk\release\app-release.apk
```

正式发布前请替换 release 签名配置，不要继续使用 debug keystore。

## 使用步骤

1. 在电脑上启动 EAiCoding 桌面端。
2. 在桌面端点击手机图标或手机模式入口。
3. 弹出二维码后，打开 Android App。
4. 点击右上角加号进入扫码页。
5. 扫描桌面端二维码。
6. 连接成功后即可在手机上继续对话。

## 局域网连接说明

App 使用局域网 HTTP 地址连接桌面端，例如：

```text
http://192.168.x.x:端口/mobile?token=...
```

因此 Android 配置中开启了：

```json
"usesCleartextTraffic": true
```

这只用于访问局域网桌面端桥接地址。如果要改造成公网远程访问，需要重新设计 HTTPS、鉴权、会话隔离和安全策略。

## 常见问题

### 扫码后一直连接中

检查以下项目：

- 手机和电脑是否连接同一个 Wi-Fi。
- 桌面端手机模式是否仍然开启。
- Windows 防火墙是否允许桌面端端口访问。
- 路由器是否开启了 AP 隔离、访客网络隔离或公司网络隔离。
- 电脑上的二维码地址是否能在手机浏览器中打开。

### 电脑能访问二维码地址，手机不能访问

通常是网络或防火墙问题。可以尝试：

- 关闭电脑代理或 VPN 后重试。
- 临时允许 EAiCoding 通过 Windows 防火墙。
- 手机和电脑连接同一个普通家庭 Wi-Fi。
- 避免使用访客 Wi-Fi、校园网、公司内网。

### App 显示离线

离线表示 App 无法拉取桌面端状态。重新打开桌面端手机二维码并扫码，或检查桌面端是否已关闭。

### 安装 APK 提示未知来源

这是 Android 对非应用商店安装包的正常提示。正式发布时建议提供源码、签名信息、APK SHA256 和查毒链接，方便用户自行验证。

## 隐私说明

- App 不保存模型 API Key。
- App 不直接请求大模型服务。
- App 会保存最近一次桌面端连接地址和 token，便于下次打开自动尝试连接。
- 对话内容来自桌面端快照，发送消息也会提交给桌面端处理。
- 当前设计只面向局域网，不建议直接暴露到公网。

## 开源说明

开源前建议确认：

- 不提交真实 API Key。
- 不提交个人测试日志。
- 不提交私有服务地址。
- 不提交签名证书和 keystore 密码。
- 如果发布 APK，提供 APK SHA256 和构建方式说明。

## 社区链接

本项目参与开源交流与推广，认可并感谢 [LINUX DO](https://linux.do/) 社区提供的开发者交流环境。

## 开源协议

请以仓库根目录的 `LICENSE` 为准。当前主仓库非 enterprise 目录内容使用 MIT License。
