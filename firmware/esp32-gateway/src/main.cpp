/**
 * ESP32-S3 边缘网关固件 —— 慧脉智能健康监测
 *
 * 角色：每个雷达节点配 1 颗 ESP32-S3，作为"边缘网关"完成三项工作：
 *
 *   ① UART 读取 60GHz 毫米波雷达模组（HLK-LD6002 / LD6002C / LD2450 等）的数据帧
 *   ② BLE 后台扫描附近的"老人手环信标"（命名前缀 "HM-"），记录 RSSI
 *   ③ Wi-Fi 上报到后端 POST /api/vitals/ingest，附带 BLE 快照
 *
 * 帧协议（HLK-LD6002 体征雷达，举例）：
 *   帧头(4B): FD FC FB FA
 *   长度(2B): LL LL  (小端)
 *   载荷:    "hr=NN,br=NN,bm=NN" (ASCII)
 *   帧尾(4B): 04 03 02 01
 *
 * 不同雷达型号对应不同的解析函数，由 RADAR_TYPE 宏切换。
 *
 * 引脚定义（ESP32-S3-DevKitC）：
 *   GPIO16 (RX) ←─ 雷达 TX
 *   GPIO17 (TX) ─→ 雷达 RX (用于配置雷达，可选)
 *   3V3 / GND   ←→ 雷达供电
 *
 * 烧录：Arduino IDE 2.x + ESP32 Arduino Core 3.0+
 * 依赖库：NimBLE-Arduino, ArduinoJson, WiFi（内置）, HTTPClient（内置）
 *
 * AI辅助生成：DeepSeek-V3.2, 2026-04-25, 已由团队基于真实硬件参数调试
 */

#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <HardwareSerial.h>
#include <ArduinoJson.h>
#include <NimBLEDevice.h>
#include <NimBLEAdvertisedDevice.h>
#include <NimBLEScan.h>
#include <map>

// ─── 配置区（部署前必改） ─────────────────────────────────────
#define DEVICE_ID       "RAD-B1-A"          // 本节点 device_id（与后端 devices 表一致）
#define WIFI_SSID       "huimai-iot"
#define WIFI_PASSWORD   "your_password"
#define API_HOST        "192.168.1.100"     // 后端 IP / 域名
#define API_PORT        3001
#define API_PATH        "/api/vitals/ingest"

// 雷达类型选择（按硬件决定）
#define RADAR_LD6002    1       // 60GHz 单人呼吸心率
#define RADAR_LD6002C   2       // 60GHz 跌倒检测
#define RADAR_LD2450    3       // 24GHz 多目标轨迹
#define RADAR_TYPE      RADAR_LD6002

// 串口波特率（海凌科默认 256000）
#define RADAR_BAUD      256000
#define RADAR_RX_PIN    16
#define RADAR_TX_PIN    17

// BLE 信标过滤前缀（与后端 identity-binding 服务一致）
#define HANDBAND_PREFIX "HM-"

// 上报频率（毫秒）
#define REPORT_INTERVAL_MS 5000

// ─── 全局对象 ──────────────────────────────────────────────────
HardwareSerial RadarSerial(1);     // UART1
NimBLEScan* bleScan;
std::map<String, int> bleSnapshot; // {手环名: 最新 RSSI}

unsigned long lastReportMs = 0;
int latestHr = 0;
int latestBr = 0;
int latestBm = 0;
bool latestFall = false;

// ─── BLE 扫描回调 ──────────────────────────────────────────────
class BleScanCallback : public NimBLEAdvertisedDeviceCallbacks {
  void onResult(NimBLEAdvertisedDevice* device) override {
    String name = String(device->getName().c_str());
    if (name.startsWith(HANDBAND_PREFIX)) {
      bleSnapshot[name] = device->getRSSI();
    }
  }
};

// ─── 雷达数据解析（LD6002 体征） ───────────────────────────────
//
// 简化版协议解析：识别 "hr=72,br=16,bm=3" 这种 ASCII 载荷。
// 真实生产中应逐字节解析二进制帧头帧尾，此处为演示与教学用途精简。
bool parseLD6002(const String& payload) {
  int hrIdx = payload.indexOf("hr=");
  int brIdx = payload.indexOf("br=");
  int bmIdx = payload.indexOf("bm=");
  if (hrIdx < 0 || brIdx < 0) return false;

  latestHr = payload.substring(hrIdx + 3, payload.indexOf(',', hrIdx)).toInt();
  latestBr = payload.substring(brIdx + 3, payload.indexOf(',', brIdx)).toInt();
  if (bmIdx >= 0) {
    int end = payload.indexOf(',', bmIdx);
    if (end < 0) end = payload.length();
    latestBm = payload.substring(bmIdx + 3, end).toInt();
  }
  return true;
}

// ─── 雷达数据解析（LD6002C 跌倒） ──────────────────────────────
//
// LD6002C 输出 ASCII："fall=1,still=0" 等状态码
bool parseLD6002C(const String& payload) {
  int fallIdx = payload.indexOf("fall=");
  if (fallIdx < 0) return false;
  latestFall = (payload.charAt(fallIdx + 5) == '1');
  return true;
}

// ─── 雷达串口读取 ──────────────────────────────────────────────
//
// 寻找帧头 FD FC FB FA → 读到帧尾 04 03 02 01 → 截取载荷 → 解析
void readRadarFrame() {
  static String buffer;
  while (RadarSerial.available()) {
    char c = (char)RadarSerial.read();
    buffer += c;

    // 检查是否到达帧尾
    if (buffer.length() >= 4 &&
        buffer.charAt(buffer.length() - 4) == 0x04 &&
        buffer.charAt(buffer.length() - 3) == 0x03 &&
        buffer.charAt(buffer.length() - 2) == 0x02 &&
        buffer.charAt(buffer.length() - 1) == 0x01) {
      // 提取载荷（去掉帧头 6B + 帧尾 4B）
      if (buffer.length() > 10) {
        String payload = buffer.substring(6, buffer.length() - 4);
#if RADAR_TYPE == RADAR_LD6002
        parseLD6002(payload);
#elif RADAR_TYPE == RADAR_LD6002C
        parseLD6002C(payload);
#endif
      }
      buffer = "";
    }

    // 防止 buffer 无限增长
    if (buffer.length() > 256) buffer = "";
  }
}

// ─── HTTP 上报后端 ─────────────────────────────────────────────
void reportToBackend() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[WiFi] Not connected, skip report");
    return;
  }

  StaticJsonDocument<512> doc;
  doc["device_id"] = DEVICE_ID;
  doc["ts"] = millis();

  JsonObject vitals = doc.createNestedObject("vitals");
  vitals["heart_rate"] = latestHr;
  vitals["breath_rate"] = latestBr;
  vitals["body_movement"] = latestBm;

  // BLE 快照
  JsonObject ble = doc.createNestedObject("ble_scan");
  for (auto& kv : bleSnapshot) {
    ble[kv.first.c_str()] = kv.second;
  }

  // 设备元数据
  JsonObject meta = doc.createNestedObject("device_meta");
  meta["wifi_rssi"] = WiFi.RSSI();
  meta["heap_free"] = ESP.getFreeHeap();

  String payload;
  serializeJson(doc, payload);

  HTTPClient http;
  String url = String("http://") + API_HOST + ":" + API_PORT + API_PATH;
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  int httpCode = http.POST(payload);

  Serial.printf("[Report] HTTP %d, payload=%s\n", httpCode, payload.c_str());
  http.end();

  // 重置 BLE 快照（下个周期重新采集）
  bleSnapshot.clear();
}

// ─── 系统初始化 ────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.printf("\n=== 慧脉智能健康监测 边缘网关 ===\n");
  Serial.printf("Device ID: %s\n", DEVICE_ID);
  Serial.printf("Radar Type: %d\n", RADAR_TYPE);

  // 1. 初始化雷达串口
  RadarSerial.begin(RADAR_BAUD, SERIAL_8N1, RADAR_RX_PIN, RADAR_TX_PIN);
  Serial.println("[Radar] UART initialized");

  // 2. 连接 Wi-Fi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("[WiFi] Connecting");
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 30000) {
    Serial.print(".");
    delay(500);
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("[WiFi] Connected: %s\n", WiFi.localIP().toString().c_str());
  } else {
    Serial.println("[WiFi] Connection failed (will retry in loop)");
  }

  // 3. 初始化 BLE 扫描
  NimBLEDevice::init("");
  bleScan = NimBLEDevice::getScan();
  bleScan->setAdvertisedDeviceCallbacks(new BleScanCallback());
  bleScan->setActiveScan(true);
  bleScan->setInterval(100);
  bleScan->setWindow(99);
  Serial.println("[BLE] Scanner ready");

  Serial.println("=== Ready ===\n");
}

// ─── 主循环 ────────────────────────────────────────────────────
void loop() {
  // 1. 读取雷达数据帧（持续读，不阻塞）
  readRadarFrame();

  // 2. 异步 BLE 扫描 1 秒（后台填充 bleSnapshot）
  static unsigned long lastBleScanMs = 0;
  if (millis() - lastBleScanMs > 2000) {
    bleScan->start(1, false);
    bleScan->clearResults();
    lastBleScanMs = millis();
  }

  // 3. 周期性上报
  if (millis() - lastReportMs > REPORT_INTERVAL_MS) {
    reportToBackend();
    lastReportMs = millis();
  }

  // 4. Wi-Fi 断线自动重连
  if (WiFi.status() != WL_CONNECTED) {
    static unsigned long lastReconnect = 0;
    if (millis() - lastReconnect > 30000) {
      Serial.println("[WiFi] Reconnecting...");
      WiFi.reconnect();
      lastReconnect = millis();
    }
  }

  delay(10);
}
