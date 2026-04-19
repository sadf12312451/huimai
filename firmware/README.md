# 慧脉智能健康监测 边缘固件

本目录包含两类边缘设备的固件代码：

```
firmware/
├── esp32-gateway/      ESP32-S3 边缘网关
│   ├── platformio.ini  PlatformIO 配置
│   └── src/main.cpp    主程序：UART 读雷达 + BLE 扫信标 + Wi-Fi 上报
│
└── nrf52-beacon/       nRF52832 BLE 身份信标手环
    ├── platformio.ini
    └── src/main.cpp    主程序：仅广播 "HM-{elderly_id}"
```

## 1. 体系架构

```
┌─────────────────┐    BLE 广播     ┌───────────────────┐
│ nRF52 信标手环  │ ──────────────→│ ESP32-S3 网关     │
│ HM-E001         │                 │ (BLE 后台扫描)    │
└─────────────────┘                 │                   │
                                    │  + UART 读雷达    │
   ┌─────────────────┐    UART      │                   │
   │ HLK-LD6002 雷达 │ ────────────→│                   │
   │ 60GHz 体征      │              └────────┬──────────┘
   └─────────────────┘                       │ Wi-Fi
                                             │ HTTP POST
                                             ▼
                            ┌───────────────────────────────┐
                            │ 后端 /api/vitals/ingest        │
                            │ ① identity-binding 决策身份   │
                            │ ② 写入 vital_sign_raw         │
                            │ ③ Redis 缓存失效              │
                            │ ④ WebSocket 推送前端          │
                            └───────────────────────────────┘
```

## 2. ESP32-S3 网关固件

### 硬件清单

| 组件 | 型号 | 数量 |
|---|---|---|
| 主板 | ESP32-S3-DevKitC-1 / WROOM-1 | 1 |
| 雷达模组 | HLK-LD6002 / LD6002C / LD2450 | 1 |
| USB-TTL（调试用） | CH340 / CP2102 | 1 |
| 杜邦线 | 4-6 根（电源 + RX + TX + GND） | 1 套 |

### 引脚接线

```
ESP32-S3              HLK-LD6002 雷达
─────────             ──────────────────
3V3       ─────────→  VCC (5V 雷达需用 USB 5V 供电)
GND       ─────────→  GND
GPIO16    ←─────────  TX (雷达数据输出)
GPIO17    ─────────→  RX (用于配置雷达，可选)
```

### 烧录步骤（PlatformIO）

```bash
# 1. 安装 PlatformIO Core
pip install platformio

# 2. 进入项目目录
cd firmware/esp32-gateway

# 3. 改 src/main.cpp 顶部的配置区：
#    - DEVICE_ID         本节点 device_id（与后端 devices 表一致）
#    - WIFI_SSID/PASSWORD
#    - API_HOST          后端 IP
#    - RADAR_TYPE        选择雷达型号

# 4. 编译 + 烧录
pio run -t upload --upload-port COM5

# 5. 串口监视
pio device monitor -b 115200
```

### 烧录步骤（Arduino IDE）

如果不想装 PlatformIO，也可以用 Arduino IDE 2.x：

1. 安装 ESP32 Arduino Core 3.0+（Boards Manager）
2. 安装库：`NimBLE-Arduino`、`ArduinoJson`
3. 选择开发板：`ESP32S3 Dev Module`
4. 复制 `src/main.cpp` 内容到 .ino 文件
5. 编译上传

### 烧录后串口输出示例

```
=== 慧脉智能健康监测 边缘网关 ===
Device ID: RAD-B1-A
Radar Type: 1
[Radar] UART initialized
[WiFi] Connecting...
[WiFi] Connected: 192.168.1.123
[BLE] Scanner ready
=== Ready ===

[Report] HTTP 201, payload={"device_id":"RAD-B1-A","ts":12345,"vitals":{"heart_rate":72,"breath_rate":16},"ble_scan":{"HM-E001":-45,"HM-E002":-78}}
```

---

## 3. nRF52 BLE 信标固件

### 硬件清单

| 组件 | 型号 | 数量 |
|---|---|---|
| nRF52 模组 | Holyiot YJ-17103 / Adafruit Feather nRF52832 | 每位老人 1 个 |
| CR2032 电池 + 电池座 | 标准件 | 1 套 |
| 调试器 | J-Link EDU Mini | 1 个（团队共用） |

### 烧录步骤

每只手环烧录前**必改**一行：

```cpp
#define ELDERLY_ID "E001"   // 改成对应老人的 ID
```

然后：

```bash
cd firmware/nrf52-beacon
pio run -t upload
```

烧录后用手机蓝牙搜索，应能看到 `HM-E001` 设备名。

### 给老人佩戴

- 设备外壳建议用 3D 打印或购买现成腕带电池盒
- CR2032 电池（3V）寿命约 6-12 个月（取决于广播间隔）
- 如果选择更高功耗的 ESP32-C3 替代，需用锂电池 + 充电管理

---

## 4. 雷达协议参考

### HLK-LD6002（60GHz 单人呼吸心率）

```
帧头(4B): FD FC FB FA
长度(2B): 0x0E 0x00（小端，14 字节载荷）
载荷:    "hr=72,br=16,bm=3"
帧尾(4B): 04 03 02 01
```

### HLK-LD6002C（60GHz 跌倒检测）

```
帧头(4B): FD FC FB FA
载荷:    "fall=1,still=0"   或   "fall=0,normal=1"
帧尾(4B): 04 03 02 01
```

### HLK-LD2450（24GHz 多目标轨迹）

```
帧头(4B): AA FF 03 00
目标 1:  X(2B), Y(2B), 速度(2B), 距离分辨率(2B)
目标 2:  ...
目标 3:  ...
帧尾(4B): 55 CC
```

详见海凌科官方协议文档（http://h.hlktech.com/download/）。

---

## 5. 调试技巧

### 用串口工具直接看雷达数据

不烧 ESP32，先用 USB-TTL + SSCOM / minicom 直接看雷达输出：

```bash
# Linux
minicom -D /dev/ttyUSB0 -b 256000

# Windows: SSCOM3.3 或 PuTTY
# 波特率 256000，校验位无，数据位 8，停止位 1
```

### 用 nRF Connect 验证手环广播

手机装 nRF Connect 或 LightBlue，扫描应看到 `HM-E001`。

### 后端测试 ingest 端点

```bash
curl -X POST http://localhost:3001/api/vitals/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "RAD-B1-A",
    "ts": 1715000000000,
    "vitals": {"heart_rate": 72, "breath_rate": 16, "body_movement": 3},
    "ble_scan": {"HM-E001": -45, "HM-E002": -82}
  }'
```

返回示例：

```json
{
  "accepted": true,
  "entry": { "time": "...", "elderlyId": "E001", "heartRate": 72, ... },
  "binding": {
    "elderly_id": "E001",
    "confidence": 0.95,
    "source": "static",
    "expectedHandband": "HM-E001"
  }
}
```

---

## 6. 现场标定

部署到真实环境后，需对 BLE-RSSI 阈值做标定（不同房间反射差异大）。

修改后端 `.env`：

```env
BIND_RSSI_CLOSE=-65         # 自家手环在场（默认 -70）
BIND_RSSI_PRESENT=-82       # 还在场（默认 -85）
BIND_HANDBAND_PREFIX=HM-    # 信标命名前缀
```

标定步骤详见 `比赛提交材料/技术文档.md` 第 5.4.3 节。
