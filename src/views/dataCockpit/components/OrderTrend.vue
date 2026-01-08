<template>
  <div class="OrderTrend">
    <div class="OrderTrend-title">
      <div class="title">{{ title }}</div>
      <el-select
        v-if="isShowSelect"
        style="width: 100px; margin-right: 10px"
        size="small"
        v-model="orderType"
        placeholder="请选择事项单"
        @change="selectChange()"
      >
        <el-option v-for="item in orderTypeList" :key="item.key" :label="item.label" :value="item.key"></el-option>
      </el-select>
    </div>
    <div ref="OrderTrend" style="width: 100%; height: 90%" v-show="isShowChart"></div>
    <no-data v-show="!isShowChart" />
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { orderTypeList } from '@/utils/enum'
import NoData from './NoData.vue'

export default {
  components: { NoData },
  name: 'OrderTrend',
  data() {
    return {
      chart: null,
      orderTypeList,
      orderType: ''
    }
  },
  props: {
    title: {
      type: String,
      default: '工单趋势统计'
    },
    axisLabel: {
      type: String,
      default: ''
    },
    yAxisName: {
      type: String,
      default: '数量（单位：个）'
    },
    isShowSelect: {
      type: Boolean,
      default: false
    },
    chartData: {
      type: Object,
      required: true,
      default: () => ({
        legendData: [],
        xAxisData: [],
        seriesData: []
      })
    },
    xAxisDataList: {
      type: Array,
      default: () => []
    }
  },
  watch: {
    chartData: {
      deep: true,
      handler(newVal, oldVal) {
        this.renderChart()
        // this.$nextTick(() => {
        // })
      }
    },
    isShowChart(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          if (this.chart) {
            this.chart.resize()
          }
        })
      }
    }
  },
  computed: {
    max() {
      //  找到最大的值this.chartData.seriesData
      if (this.axisLabel) return 100
      return Math.max(...this.chartData.seriesData.map((item) => Math.max(...item.data)))
    },
    isShowChart() {
      const { legendData, seriesData } = this.chartData
      return legendData && seriesData && seriesData.length > 0
    }
  },
  mounted() {
    this.chart = echarts.init(this.$refs.OrderTrend)
    // this.renderChart()
    window.addEventListener('resize', this.resizeChart)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeChart)
    if (this.chart) {
      // this.chart.dispose()
    }
  },
  methods: {
    renderChart() {
      const { legendData, xAxisData, seriesData } = this.chartData
      const option = {
        backgroundColor: '#f7f9fc',
        title: {
          text: '',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          formatter: (params) => {
            return params.length < 0
              ? ''
              : `<div>${params.at(0).axisValue}</div>` +
                  params
                    .map((param) => {
                      const color = this.getColorByName(param.seriesName) // 获取系列名称对应的颜色
                      return `
                      <li style="color: ${color};  font-size: 18px;">
                      <span style="color:#999;font-size: 14px;">${param.seriesName}：${param.value}${
                        this.axisLabel ? '%' : ''
                      }</span>
                      </li>
                    `
                    })
                    .join('')
          }
        },
        legend: {
          data: legendData.map((item) => ({
            name: item,
            icon: 'circle',
            itemStyle: {
              color: this.getColorByName(item) // 设置图标颜色
            }
          })),
          //   orient: 'vertical',
          right: '0%',
          top: '0%'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: this.xAxisDataList
        },
        yAxis: {
          type: 'value',
          name: this.yAxisName,

          max: this.max,
          axisLabel: {
            // 这里添加axisLabel配置
            formatter: (value) => {
              return value + this.axisLabel
            }
          }
        },
        series: seriesData.map((series) => ({
          ...series,
          type: 'line',
          showSymbol: false,
          lineStyle: {
            color: this.getColorByName(series.name)
          }
        }))
      }

      this.chart.setOption(option, true)
    },
    resizeChart() {
      if (this.chart) {
        console.log('resizeChart')
        this.chart.resize()
      }
    },
    selectChange() {
      this.$emit('change', this.orderType)
    },
    getColorByName(name) {
      const colorList = [
        '#207DF5',
        '#4DB9FF',
        '#FF754D',
        '#FFC456',
        '#038A72',
        '#08D79A',
        '#693CFF',
        '#8A66FF',
        '#1A60BA',
        '#85BBFF'
      ]
      const colorMap = {
        全部: '#0065C0',
        维修单: '#4EB584',
        巡检单: '#FFC456',
        工程单: '#4DB9FF',
        事项单: '#FF754D',
        值守单: '#0065C0'
      }
      //  colorList[] 找到name和seriesData.name对应的索引
      return colorMap[name] || colorList[this.chartData.seriesData.findIndex((item) => item.name === name)]
    }
  }
}
</script>

<style scoped lang="scss">
.OrderTrend {
  // min-width: 900px;
  width: 100%;
  height: 398px;
  background: #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  margin-top: 16px;
  padding: 20px;
  box-sizing: border-box;
  .OrderTrend-title {
    display: flex;
    justify-content: space-between;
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
}
</style>
