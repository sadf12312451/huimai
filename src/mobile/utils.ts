export function alertTypeToPlain(type: string): string {
  const map: Record<string, string> = {
    heart_rate_high: '心率过高',
    heart_rate_low: '心率过低',
    breath_abnormal: '呼吸不正常',
    breath_pause: '呼吸暂停',
    static_long: '长时间没动',
    device_offline: '设备断了',
    heartbeat_abnormal: '心跳不规律',
    leave_bed: '下床了',
    fall: '跌倒了！',
    sos: '紧急求助',
  }
  return map[type] ?? type
}

export function timeAgo(timestamp: string): string {
  const now = Date.now()
  const then = new Date(timestamp).getTime()
  const diffMs = now - then
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffMin < 1) return '刚刚'
  if (diffMin < 60) return `${diffMin}分钟前`
  if (diffHour < 24) return `${diffHour}小时前`
  if (diffDay < 2) return '昨天'
  if (diffDay < 7) return `${diffDay}天前`

  const d = new Date(timestamp)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${mm}月${dd}日`
}
