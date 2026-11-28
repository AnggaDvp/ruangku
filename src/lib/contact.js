export const WHATSAPP_NUMBER = '6283876951655'
export const WHATSAPP_DISPLAY = '083876951655'

export const waReportUrl = (text = 'Halo, saya mau lapor masalah pada web RuangKu.') =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
