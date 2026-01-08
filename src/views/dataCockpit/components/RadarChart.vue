<!-- RadarChart.vue -->
<template>
  <div class="RadarChart">
    <div class="RadarChart-title">
      <div class="title">超时统计</div>
      <li>超时工单数</li>
    </div>
    <el-divider></el-divider>
    <div ref="chart" style="width: 100%; height: 100%"></div>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'RadarChart',
  props: {
    chartData: {
      type: Object,
      required: true
    }
  },
  mounted() {
    this.initChart()
  },
  data() {
    return {}
  },
  computed: {
    getMax() {
      return Math.max(...this.chartData.values)
    },
    indicator() {
      // 首先检查 chartData 是否存在
      if (!this.chartData) {
        console.error('chartData is not defined')
        return []
      }

      const values = this.chartData.values
      const maxValues = this.chartData.maxValues

      // 检查 values 和 maxValues 是否存在且长度足够
      if (!values || !maxValues || values.length < 4 || maxValues.length < 4) {
        console.error('Invalid data length')
        return []
      }

      return [
        { name: '维修单', num: this.chartData.values[0], max: this.chartData.maxValues[0] },
        { name: '巡检单', num: this.chartData.values[1], max: this.chartData.maxValues[1] },
        { name: '工程单', num: this.chartData.values[2], max: this.chartData.maxValues[2] },
        { name: '事项单', num: this.chartData.values[3], max: this.chartData.maxValues[3] },
        { name: '事项单', num: this.chartData.values[3], max: this.chartData.maxValues[3] },
        { name: '值守单', num: this.chartData.values[4], max: this.chartData.maxValues[4] }
      ]
    }
  },
  methods: {
    initChart() {
      const chart = echarts.init(this.$refs.chart)
      const option = {
        tooltip: {
          formatter: (val, opts) => {
            let str = ''
            this.indicator.forEach((item) => {
              str += `${item.name}超时数：${item.num} ; 总单数：${item.max}<br>`
            })
            return str
          }
        },
        radar: {
          // Define the radar chart axes
          indicator: [
            { name: '维修单', max: this.chartData.maxValues[0] },
            { name: '巡检单', max: this.chartData.maxValues[1] },
            { name: '工程单', max: this.chartData.maxValues[2] },
            { name: '事项单', max: this.chartData.maxValues[3] },
            { name: '值守单', max: this.chartData.maxValues[4] }
          ],
          radius: '70%', // 设置雷达图大小
          startAngle: 25, // 逆时针旋转15度，正值代表顺时针旋转
          splitNumber: 5,
          center: ['50%', '50%']
        },
        series: [
          {
            name: '超时工单数',
            type: 'radar',
            areaStyle: {
              color: 'rgba(255, 99, 71, 0.5)' // 区域颜色（带透明度的红色）
            },
            lineStyle: {
              color: 'rgb(255, 99, 71)' // 线条颜色（红色）
            },
            symbol: 'none', // 去除线上的点
            data: [
              {
                value: this.chartData.values,
                name: '超时工单数'
              }
            ]
          }
        ]
      }
      chart.setOption(option)
    }
  },
  watch: {
    chartData: {
      handler(newData) {
        this.initChart()
      },
      deep: true
    }
  }
}
</script>

<style scoped lang="scss">
.RadarChart {
  min-width: 400px;
  height: 398px;
  background: #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  margin-top: 16px;
  padding: 20px;
  margin-right: 16px;
  box-sizing: border-box;
  .RadarChart-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    li {
      list-style-type: none;
      position: relative;
      padding-left: 20px;

      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 14px;
      color: #7f8ea4;
      line-height: 20px;
      text-align: left;
      font-style: normal;
    }
    li::before {
      content: '•';
      position: absolute;
      left: 0;
      font-size: 20px;
      top: -2px;
      color: #ff754d !important;
    }
  }
}
.title {
  // width: 72px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 500;
  font-size: 16px;
  color: #222222;
  line-height: 22px;
  text-align: left;
  font-style: normal;
  position: relative;
  margin-right: 12px;

  &::after {
    position: absolute;
    top: 5px;
    left: -10px;
    content: '';
    width: 4px;
    height: 16px;
    background-color: #317dff;
  }
}
.el-divider--horizontal {
  margin: 0;
  margin-top: 10px;
}
</style>
