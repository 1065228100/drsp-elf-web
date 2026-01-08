<template>
  <div class="warehouse-bar-chart">
    <div ref="barChart" class="bar-chart" v-show="isShowChart"></div>
    <no-data v-show="!isShowChart" />
  </div>
</template>

<script>
import * as echarts from 'echarts'
import NoData from '@/views/dataCockpit/components/NoData.vue'

export default {
  name: 'WarehouseBarChart',
  components: { NoData },
  props: {
    data: {
      type: Array,
      default: () => []
    },
    colors: {
      type: Array,
      default: () => [
        { offset: 0, color: '#377DF5' },
        { offset: 1, color: '#207DF5' }
      ]
    },
    yAxisUnit: {
      type: String,
      default: ''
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
        this.chart = echarts.init(this.$refs.barChart)
      }

      const xAxisData = this.data.map((item) => item.name)
      const seriesData = this.data.map((item) => item.value)

      const maxValue = Math.max(...seriesData)
      const yAxisMax = Math.ceil(maxValue * 1.2)
      const interval = Math.ceil(yAxisMax / 5)

      const option = {
        grid: {
          left: '5%',
          right: '5%',
          bottom: '10%',
          top: '5%',
          containLabel: true
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderColor: '#eee',
          borderWidth: 1,
          padding: [10, 15],
          textStyle: {
            color: '#333'
          },
          formatter: (params) => {
            const data = params[0]
            return `
              <div style="font-size:14px;color:#666;font-weight:500;margin-bottom:8px">
                ${data.name}
              </div>
              <div style="font-size:13px;color:#666">
                数量：<span style="font-weight:bold;color:#333">${data.value}</span>
              </div>
            `
          }
        },
        xAxis: {
          type: 'category',
          data: xAxisData,
          axisTick: {
            show: false
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: '#E0E6F1'
            }
          },
          axisLabel: {
            color: '#666',
            interval: 0,
            rotate: this.data.length > 8 ? 45 : 0
          }
        },
        yAxis: {
          type: 'value',
          max: yAxisMax,
          interval: interval,
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          splitLine: {
            lineStyle: {
              color: '#E0E6F1',
              type: 'dashed'
            }
          },
          axisLabel: {
            color: '#666',
            formatter: (value) => {
              return value + (this.yAxisUnit || '')
            }
          }
        },
        series: [
          {
            type: 'bar',
            data: seriesData,
            barWidth: '40%',
            showBackground: true,
            backgroundStyle: {
              color: 'rgba(220, 220, 220, 0.2)'
            },
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, this.colors),
              borderRadius: [4, 4, 0, 0]
            },
            label: {
              show: true,
              position: 'top',
              color: '#333',
              formatter: '{c}'
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.2)'
              }
            },
            animationType: 'scale',
            animationEasing: 'elasticOut',
            animationDelay: function (idx) {
              return idx * 100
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
    }
  }
}
</script>

<style scoped lang="scss">
.warehouse-bar-chart {
  height: 100%;
  position: relative;
  background: #ffffff;
  border-radius: 8px;
  transition: all 0.3s ease;
  // padding: 16px;

  .bar-chart {
    width: 100%;
    height: 100%;
    transition: opacity 0.3s ease;
  }

  :deep(.el-loading-mask) {
    background-color: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(4px);
  }
}
</style>
