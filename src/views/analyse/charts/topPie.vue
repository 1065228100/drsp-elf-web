<template>
  <div class="jzyd-chart-pie">
    <div class="chart-content">
      <div class="chart-ref" ref="echartsRef" />
    </div>
  </div>
</template>

<script>
import * as $echarts from 'echarts'
import { pieOptions, colors } from "./options";

export default {
  name: 'chartPie',
  props: {
    pieRange: { type: Array, default: () => ['55%', '85%'] },
    label: String
  },
  data() {
    return {
      echarts: null,
      pieData: null,
      timer: null,
    }
  },
  computed: {
    sidebar() {
      return this.$store.state.app.sidebar.opened
    }
  },
  watch: {
    sidebar() {
      this.onPageResize()
    }
  },
  mounted() {
    window.addEventListener('resize', this.onPageResize)
    if (!this.echarts) {
      this.echarts = $echarts.init(this.$refs['echartsRef'])
    }
  },
  methods: {
    chartPie(pieData) {
      this.pieData = pieData
      const options = pieOptions(this.pieData, this.label, this.pieRange)
      this.echarts.setOption(options)
    },
    onPageResize() {
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        if (this.echarts) {
          this.echarts.resize()
        }
      }, 500)
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.onPageResize)
  }
}
</script>

<style scoped lang="scss">
.jzyd-chart-pie {
  width: 100%;
  height: 100%;
  padding: 0 5px;
  box-sizing: border-box;
  display: flex;
  align-items: center;

  .chart-content {
    height: 100%;
    flex: 3;
    display: flex;
    align-items: center;
    position: relative;

    .chart-ref {
      height: 100%;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

}
</style>
