<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2023-07-31 16:53:47
 * @LastEditors: hehua
 * @LastEditTime: 2023-09-18 18:19:23
-->
<template>
  <div class="jzyd-chart-period-line" ref="chartEl"></div>
</template>
<script>
import * as echarts from 'echarts'
export default {
  name: 'ChartBlock',
  props: {
    option: {
      type: Object,
      default: () => { }
    },
    width: {
      type: String,
      default: '100%!'
    },
    height: {
      type: String,
      default: '100%!'
    },
    mode: {
      type: String,
      default: 'light',//dark
    },
  },
  data() {
    return {
      chart: null,
    }
  },

  watch: {
    option: {
      handler(newValue, oldValue) {
        this.setOption(newValue)
      },
      deep: true
    },
    width() {
      this.setOption()
    },
    height() {
      this.setOption()
    }
  },
  mounted() {

    setTimeout(() => this.setOption())

    window.addEventListener("resize", () => {
      this.chart.resize();
    });
  },
  methods: {
    setOption(option) {
      //检测是否已经存在echarts实例，如果不存在，则不再去初始化
      let myChart = echarts.getInstanceByDom(this.$refs.chartEl)
      if (myChart == null) {
        this.chart = echarts.init(
          this.$refs.chartEl,
          this.mode,
        )
      } else {
        myChart.updateLabelLayout()
      }
      this.chart.setOption(option || this.option, true)
    }
  }
}
</script>

<style>
.jzyd-chart-period-line {
  width: 100%;
  height: 100%;
}
</style>
