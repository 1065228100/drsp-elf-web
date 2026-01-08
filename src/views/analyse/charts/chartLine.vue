<template>
  <div class="jzyd-chart-period-line" ref="chartEl"></div>
</template>

<script>
import * as $echarts from 'echarts'
export default {
  name: 'chartLine',
  props: {
    option: {
      type: Object,
      default: () => { }
    },
  },
  data() {
    return {
      echarts: null,
    }
  },
  watch: {
    option() {
      this.setEchartOption()
    }
  },
  mounted() {
    setTimeout(() => this.setEchartOption())
  },
  methods: {
    setEchartOption(option) {
      if (!this.$refs.chartEl) return
      let myChart = $echarts.getInstanceByDom(this.$refs.chartEl)
      if (myChart == null) this.chart = $echarts.init(this.$refs.chartEl,)
      this.chart.setOption(option || this.option, { notMerge: false })
    },
  }
}
</script>

<style scoped lang="scss">
.jzyd-chart-period-line {
  width: 100%;
  height: 100%;
}
</style>
