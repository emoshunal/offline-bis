const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve',
  'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
const SCALES = ['', 'Thousand', 'Million', 'Billion']

function chunk(n) {
  const words = []
  if (n >= 100) {
    words.push(ONES[Math.floor(n / 100)], 'Hundred')
    n %= 100
  }
  if (n >= 20) {
    words.push(TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''))
  } else if (n > 0) {
    words.push(ONES[n])
  }
  return words.join(' ')
}

function integerToWords(n) {
  if (n === 0) return 'Zero'
  const parts = []
  let scale = 0
  while (n > 0) {
    const c = n % 1000
    if (c) parts.unshift(chunk(c) + (SCALES[scale] ? ' ' + SCALES[scale] : ''))
    n = Math.floor(n / 1000)
    scale++
  }
  return parts.join(' ')
}

/** 1250.5 -> "One Thousand Two Hundred Fifty Pesos and 50/100" */
export function amountInWords(amount) {
  const value = Math.round(Number(amount || 0) * 100)
  const pesos = Math.floor(value / 100)
  const centavos = value % 100
  return `${integerToWords(pesos)} Peso${pesos === 1 ? '' : 's'}${centavos ? ` and ${String(centavos).padStart(2, '0')}/100` : ' Only'}`
}
