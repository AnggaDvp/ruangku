export const money = (value) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
}).format(Number(value) || 0)

export const dateLabel = (value) => {
  if (!value) return '-'
  const date = typeof value === 'string' ? new Date(`${value.slice(0, 10)}T00:00:00`) : value
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

export const currentMonthISO = () => todayISO().slice(0, 7)

export function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const monthLabel = (date = new Date()) => new Intl.DateTimeFormat('id-ID', {
  month: 'long', year: 'numeric',
}).format(date)

export const monthLabelFromISO = (month) => monthLabel(new Date(`${month}-01T00:00:00`))

export function formatBytes(bytes) {
  const n = Number(bytes) || 0
  if (n < 1024) return `${n} B`
  const units = ['KB', 'MB', 'GB']
  let value = n / 1024
  let index = 0
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024
    index += 1
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[index]}`
}

export const relativeTime = (value) => {
  if (!value) return ''
  const diff = Date.now() - new Date(value).getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'baru saja'
  if (minutes < 60) return `${minutes} menit lalu`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days} hari lalu`
  return dateLabel(value)
}

export const fileExtension = (name) => (name || '').split('.').pop()?.toLowerCase() || ''

export const FILE_CATEGORIES = ['Dokumen', 'Gambar', 'Spreadsheet', 'Presentasi', 'Arsip', 'Lainnya']

export function categoryForFile(name) {
  const ext = fileExtension(name)
  if (['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'].includes(ext)) return 'Dokumen'
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) return 'Spreadsheet'
  if (['ppt', 'pptx', 'odp'].includes(ext)) return 'Presentasi'
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'heic'].includes(ext)) return 'Gambar'
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'Arsip'
  return 'Lainnya'
}

export const isImageFile = (file) =>
  (file?.mime_type || '').startsWith('image/') ||
  ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'heic'].includes(fileExtension(file?.name))

export const isPdfFile = (file) =>
  file?.mime_type === 'application/pdf' || fileExtension(file?.name) === 'pdf'

const VIDEO_EXT = ['mp4', 'webm', 'ogv', 'mov', 'm4v', 'avi', 'mkv']
const AUDIO_EXT = ['mp3', 'wav', 'ogg', 'oga', 'm4a', 'aac', 'flac', 'opus']
const TEXT_EXT = [
  'txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'xml', 'yml', 'yaml', 'log', 'ini',
  'js', 'jsx', 'ts', 'tsx', 'css', 'html', 'htm', 'py', 'php', 'java', 'c', 'cpp',
  'sh', 'sql', 'env', 'gitignore',
]
const OFFICE_EXT = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'odt', 'ods', 'odp', 'rtf']

export const isVideoFile = (file) =>
  (file?.mime_type || '').startsWith('video/') || VIDEO_EXT.includes(fileExtension(file?.name))

export const isAudioFile = (file) =>
  (file?.mime_type || '').startsWith('audio/') || AUDIO_EXT.includes(fileExtension(file?.name))

export const isTextFile = (file) =>
  (file?.mime_type || '').startsWith('text/') || TEXT_EXT.includes(fileExtension(file?.name))

export const isOfficeFile = (file) => OFFICE_EXT.includes(fileExtension(file?.name))

// Menentukan cara pratinjau file, mirip Google Drive.
export function previewKind(file) {
  if (isImageFile(file)) return 'image'
  if (isPdfFile(file)) return 'pdf'
  if (isVideoFile(file)) return 'video'
  if (isAudioFile(file)) return 'audio'
  if (isTextFile(file)) return 'text'
  if (isOfficeFile(file)) return 'office'
  return 'none'
}
