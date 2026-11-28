import { onMounted, onBeforeUnmount, watch, shallowRef, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import annotationPlugin from 'chartjs-plugin-annotation'

Chart.register(...registerables, annotationPlugin)

// Shared chart styling (flag palette)
export const FLAG = {
  blue: '#0038A8',
  blueLight: '#4F7BD9',
  bluePale: '#9DB5EC',
  red: '#CE1126',
  redLight: '#E5677A',
  gold: '#E0A800',
  slate: '#94A3B8',
  navy: '#0B1F4D'
}

export const tooltipStyle = {
  backgroundColor: FLAG.navy,
  padding: 12,
  cornerRadius: 8,
  titleFont: { size: 11, weight: 'bold' },
  bodyFont: { size: 12, weight: 'bold' }
}

export const percent = (value, total) => (total ? ((value / total) * 100).toFixed(1) : '0.0')

/**
 * Draws a Chart.js chart on `canvasRef` and redraws it whenever `source` changes.
 * `buildConfig(data, ctx)` returns a Chart.js config, or null to draw nothing.
 */
export function useChart(canvasRef, buildConfig, source) {
  const chart = shallowRef(null)

  const render = async () => {
    await nextTick()
    chart.value?.destroy()
    chart.value = null
    const canvas = canvasRef.value
    if (!canvas || !source.value) return
    const config = buildConfig(source.value, canvas.getContext('2d'))
    if (config) chart.value = new Chart(canvas, config)
  }

  onMounted(render)
  watch(source, render)
  onBeforeUnmount(() => chart.value?.destroy())

  return chart
}
