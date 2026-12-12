export function formatDuration(seconds) {
  if (seconds === 0) return '不到 1 秒'

  const units = [[86400, '天'], [3600, '小時'], [60, '分鐘'], [1, '秒']]
  return units.flatMap(([size, label]) => {
    const count = Math.floor(seconds / size)
    seconds %= size
    return count ? [count + ' ' + label] : []
  }).join(' ')
}
