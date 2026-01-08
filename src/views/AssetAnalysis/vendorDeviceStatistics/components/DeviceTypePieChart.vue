<template>
  <div class="device-type-pie-chart">
    <div class="pie-chart-container">
      <div ref="pieChart" class="pie-chart" v-show="isShowChart"></div>
      <div class="pie-chart-center" v-show="isShowChart"></div>
      <no-data v-show="!isShowChart" />
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import NoData from '@/views/dataCockpit/components/NoData.vue'

export default {
  name: 'DeviceTypePieChart',
  components: { NoData },
  props: {
    data: {
      type: Array,
      default: () => []
    },
    title: {
      type: String,
      default: '设备类型分布'
    }
  },
  data() {
    return {
      chart: null
    }
  },
  computed: {
    isShowChart() {
      return this.data && this.data.length > 0
    },
    total() {
      return this.data.reduce((acc, item) => acc + item.value, 0)
    }
  },
  watch: {
    data: {
      deep: true,
      handler() {
        this.$nextTick(() => {
          this.initChart()
        })
      }
    },
    isShowChart(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.initChart()
        })
      }
    }
  },
  mounted() {
    this.initChart()
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    this.disposeChart()
  },
  methods: {
    initChart() {
      if (!this.isShowChart) return

      if (!this.chart) {
        this.chart = echarts.init(this.$refs.pieChart)
      }

      const option = {
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderColor: '#eee',
          borderWidth: 1,
          padding: [10, 15],
          textStyle: {
            color: '#333'
          },
          formatter: (params) => {
            return `
              <div style="font-size:14px;color:#666;font-weight:500;margin-bottom:8px">
                ${params.name}
              </div>
              <div style="font-size:13px;color:#666">
                数量：<span style="font-weight:bold;color:#333">${params.value}</span>
              </div>
              <div style="font-size:13px;color:#666">
                占比：<span style="font-weight:bold;color:#333">${params.percent}%</span>
              </div>
            `
          }
        },
        legend: {
          type: 'scroll',
          orient: 'vertical',
          right: '5%',
          top: 'middle',
          itemWidth: 10,
          itemHeight: 10,
          pageButtonPosition: 'end',
          pageButtonGap: 5, // 按钮之间的间距
          pageButtonItemGap: 5, // 按钮内部的间距
          pageTextStyle: {
            color: '#666'
          },
          textStyle: {
            fontSize: 14,
            color: '#666',
            padding: [0, 0, 0, 4],
            rich: {
              name: {
                width: 100,
                color: '#666'
              },
              value: {
                width: 45,
                align: 'right',
                color: '#333',
                fontWeight: 'bold'
              },
              percent: {
                width: 50,
                align: 'right',
                color: '#666',
                fontWeight: 'bold'
              }
            }
          },
          formatter: (name) => {
            const item = this.data.find((d) => d.name === name)
            if (name.length > 10) {
              name = name.slice(0, 10) + '...'
            }

            return `{name|${name}}{value|${item.value}台}{percent|${item.percentage}%}`
          }
        },
        series: [
          {
            type: 'pie',
            radius: ['45%', '75%'],
            center: ['30%', '50%'],
            avoidLabelOverlap: false,
            label: {
              show: false
            },
            emphasis: {
              scale: true,
              scaleSize: 5,
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.2)'
              }
            },
            labelLine: {
              show: false
            },
            itemStyle: {
              borderWidth: 2,
              borderColor: '#fff'
            },
            data: this.data.map((item) => ({
              ...item
            })),
            animationType: 'scale',
            animationEasing: 'elasticOut',
            animationDelay: function (idx) {
              return Math.random() * 200
            }
          }
        ]
      }

      this.chart.setOption(option, true)
    },
    handleResize() {
      if (this.chart) {
        this.chart.resize()
      }
    },
    disposeChart() {
      if (this.chart) {
        this.chart.dispose()
        this.chart = null
      }
    },
    getLighterColor(color, percent) {
      const lighterColor = (hex, percent) => {
        hex = hex.replace('#', '')
        const num = parseInt(hex, 16)
        const amt = Math.round(2.55 * percent)
        const R = (num >> 16) + amt
        const G = ((num >> 8) & 0x00ff) + amt
        const B = (num & 0x0000ff) + amt
        return (
          '#' +
          (
            0x1000000 +
            (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
            (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
            (B < 255 ? (B < 1 ? 0 : B) : 255)
          )
            .toString(16)
            .slice(1)
        )
      }
      return lighterColor(color, percent)
    }
  }
}
</script>

<style scoped lang="scss">
.device-type-pie-chart {
  height: 100%;
  position: relative;
  background: #ffffff;
  border-radius: 8px;
  transition: all 0.3s ease;
  // padding: 16px;

  .pie-chart-container {
    position: relative;
    height: 100%;

    .pie-chart {
      width: 100%;
      height: 100%;
      transition: opacity 0.3s ease;
    }
  }

  :deep(.el-loading-mask) {
    background-color: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(4px);
  }
}
</style>
