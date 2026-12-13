/**
 * Declarative Chart.js component. The state.config shape is the native Chart.js config.
 */
globalThis.Component.register('Chart', container => {
  const canvas = container.querySelector('canvas')
  const buttons = container.getAttribute('legend') === 'buttons'
  const legendOptions = config => config.options?.plugins?.legend
  container.state.legendItems = []
  let instance = null
  const create = config => {
    instance?.destroy()
    const source = config && typeof config === 'object' ? config : { type: 'line', data: { labels: [], datasets: [] } }
    const originalClick = source.options?.onClick
    const originalHover = source.options?.onHover
    const chartConfig = {
      ...source,
      data: source.data || { labels: [], datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...(source.options || {}),
        onClick(event, elements, chart) {
          originalClick?.call(this, event, elements, chart)
          container.dispatchEvent(new CustomEvent('chartclick', { detail: { event, elements, chart }, bubbles: false }))
        },
        onHover(event, elements, chart) {
          originalHover?.call(this, event, elements, chart)
          container.dispatchEvent(new CustomEvent('charthover', { detail: { event, elements, chart }, bubbles: false }))
        }
      }
    }
    if (buttons && source.options?.plugins !== false && legendOptions(source) !== false && legendOptions(source)?.display !== false) {
      chartConfig.options.plugins = { ...source.options?.plugins, legend: { ...legendOptions(source), display: false } }
      chartConfig.plugins = [...(source.plugins || []), {
        id: 'ui-button-legend',
        afterUpdate(chart) {
          container.state.legendItems = chart.legend?.legendItems?.map((item, index) => ({ ...item, index })) ?? []
        }
      }]
    } else {
      container.state.legendItems = []
    }
    instance = new globalThis.Chart(canvas, chartConfig)
    container.instance = instance
    return instance
  }
  container.toggleLegend = (event, index) => {
    const legend = instance?.legend
    const item = legend?.legendItems[index]
    if (item) legend.options.onClick?.call(legend, { type: 'click', native: event, x: null, y: null }, item, legend)
  }
  container.update = (config, mode) => {
    if (config !== undefined) {
      container.state.config = config
      return container.instance
    }
    instance?.update(mode)
    return instance
  }
  container.resize = () => instance?.resize()
  container.destroy = () => { instance?.destroy(); instance = null; container.instance = null; container.state.legendItems = [] }
  container.state.__watch('config', create)
  create(container.state.config)
  globalThis.DOMDisposer.add(container, container.destroy)
}, globalThis.Util.makeDom(/*html*/`
<div class="chart-root d-flex flex-column w-100 h-100">
  <div class="position-relative flex-fill"><canvas class="position-absolute top-0 start-0"></canvas></div>
  <div class="d-flex justify-content-center flex-wrap gap-1 pt-1" $if="this.state.legendItems.length">
    <button class="btn btn-link btn-sm text-body-secondary text-decoration-none" type="button" $each="this.state.legendItems" as="item" key="index" $aria-pressed="String(!item.hidden)" $onclick="this.toggleLegend(event,item.index)">
      <span class="me-1" aria-hidden="true" $style="typeof item.fillStyle==='string'?'color:'+item.fillStyle:''">●</span><span $class="item.hidden?'text-decoration-line-through':''" $text="item.text"></span>
    </button>
  </div>
</div>
`), globalThis.Util.makeDom(/*html*/`<style>
  Chart { display:block; min-height:240px; }
  .ratio > Chart { min-height:0; }
  Chart > .chart-root { min-height:inherit; }
  Chart > .chart-root > .flex-fill { min-height:0; }
</style>`))
