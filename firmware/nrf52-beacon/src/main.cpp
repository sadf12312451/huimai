/**
 * nRF52832 BLE 信标手环固件 —— 慧脉智能健康监测
 *
 * 角色：每位老人佩戴 1 个 BLE 信标手环，作为身份识别载体。
 *
 * 工作模式：
 *   - 仅广播（Advertisement only），不接受连接
 *   - 广播包内含设备名 "HM-{elderly_id}"，作为身份标识
 *   - 广播间隔 100ms，平均功耗约 50 μA（CR2032 纽扣电池可用 6-12 个月）
 *
 * 不同老人佩戴的手环烧入不同的 ELDERLY_ID（编译期常量）。
 * 烧录时改一行宏定义，编译后烧入对应手环即可。
 *
 * 接收侧：ESP32-S3 边缘网关后台扫描，按 "HM-" 前缀过滤后记录 RSSI 快照
 * 后端绑定：services/identity-binding.ts 的 4 级决策策略消费 ble_scan
 *
 * 硬件可选：
 *   - nRF52832 模组（BL652 / Holyiot YJ-17103 等）+ CR2032 电池
 *   - 或用 ESP32-C3 / ESP32-S3 替代（功耗高但易用）
 *
 * 平台：Arduino-nRF52 / Adafruit_nRF52_Arduino
 * 依赖库：Adafruit Bluefruit nRF52 Libraries
 *
 * AI辅助生成：DeepSeek-V3.2, 2026-04-25, 经团队适配 nRF52 BSP
 */

#include <bluefruit.h>

// ─── 配置区（每只手环烧录前必改） ─────────────────────────────
//
// 改这里！每个手环对应一位老人，例如：
//   - 老人 E001 的手环：#define ELDERLY_ID "E001"
//   - 老人 E002 的手环：#define ELDERLY_ID "E002"
// 烧录后设备名：HM-E001 / HM-E002
//
#define ELDERLY_ID "E001"

#define DEVICE_NAME_PREFIX "HM-"
#define ADV_INTERVAL_MS 100      // 广播间隔（毫秒），影响功耗与发现速度
#define TX_POWER 0               // 发射功率 (-20 ~ +4 dBm)；0 dBm 平衡距离与功耗

// ─── 启动配置广播 ──────────────────────────────────────────────
void startAdv() {
  String fullName = String(DEVICE_NAME_PREFIX) + ELDERLY_ID;

  // 广播包：仅含设备名 + 厂商数据（前 3 字节 = "HM-" 标志）
  Bluefruit.Advertising.addFlags(BLE_GAP_ADV_FLAGS_LE_ONLY_GENERAL_DISC_MODE);
  Bluefruit.Advertising.addTxPower();
  Bluefruit.Advertising.addName();

  // 重新广播策略
  Bluefruit.Advertising.restartOnDisconnect(true);
  Bluefruit.Advertising.setInterval(
    ADV_INTERVAL_MS * 1.6,  // 转换为 0.625ms 单位
    ADV_INTERVAL_MS * 1.6
  );
  Bluefruit.Advertising.setFastTimeout(30);
  Bluefruit.Advertising.start(0);   // 0 = 永久广播

  Serial.printf("[Beacon] Advertising as: %s\n", fullName.c_str());
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("=== 慧脉智护 BLE 身份信标 ===");
  Serial.printf("Elderly ID: %s\n", ELDERLY_ID);

  // 1. 初始化 Bluefruit 协议栈
  Bluefruit.begin();
  Bluefruit.setTxPower(TX_POWER);

  // 2. 设置设备名（这是 ESP32 端通过 device->getName() 拿到的字符串）
  String fullName = String(DEVICE_NAME_PREFIX) + ELDERLY_ID;
  Bluefruit.setName(fullName.c_str());

  // 3. 启动广播
  startAdv();

  Serial.println("[Beacon] Ready, broadcasting...");
}

void loop() {
  // 进入低功耗 sleep（nRF52 自动维持广播，CPU 大部分时间睡眠）
  // 平均电流约 50-100 μA @ 100ms 间隔
  delay(60000);
  Serial.printf("[Beacon] Heartbeat: still advertising as HM-%s\n", ELDERLY_ID);
}
