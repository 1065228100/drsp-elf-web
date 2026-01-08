<template>
  <div class="RepairRanking">
    <div class="RepairRanking_title">
      <div class="title">{{ title }}</div>

      <div :class="{ more_dialog: true, isShowChart: !isShowChart }" @click="openDialog">查看更多</div>
    </div>
    <div class="RepairRanking_table">
      <div>{{ label }}</div>
      <div>维修次数（次）</div>
    </div>
    <el-divider></el-divider>
    <div ref="RepairRanking" v-show="isShowChart" class="RepairRanking_chart"></div>
    <no-data v-show="!isShowChart" />
  </div>
</template>

<script>
import * as echarts from 'echarts'
import NoData from './NoData.vue'

export default {
  components: { NoData },
  name: 'RepairRanking',
  props: {
    label: {
      type: String,
      default: '设备类型名称',
    },
    title: {
      type: String,
      default: '设备类型维修排行',
    },
    colorList: {
      type: Array,
      default: () => ['#FF8C00', '#FFBB33', '#FFBB33', '#ADD8E6', '#ADD8E6', '#ADD8E6'],
    },
    data: {
      type: Object,
      required: true,
      default: () => ({
        categories: [],
        values: [],
      }),
    },
    barWidth: {
      type: String,
      default: '24',
    },
  },
  data() {
    return {
      chart: null,
    }
  },
  mounted() {
    this.chart = echarts.init(this.$refs.RepairRanking)
    window.addEventListener('resize', this.resizeChart)
    // this.initChart()
  },
  watch: {
    data: {
      handler() {
        this.initChart()
      },
      deep: true,
    },
    isShowChart(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.resizeChart()
        })
      }
    },
  },
  computed: {
    isShowChart() {
      const { values } = this.data
      return values && values.length > 0
    },
  },
  methods: {
    initChart() {
      const dataWithColors = this.data.categories
        .map((category, index) => {
          return {
            category,
            value: this.data.values[index],
            color: this.colorList[index],
          }
        })
        .sort((a, b) => a.value - b.value)

      const sortedCategories = dataWithColors.map((item) => item.category)
      const sortedValues = dataWithColors.map((item) => item.value)
      const sortedColors = dataWithColors.map((item) => item.color)
      const option = {
        tooltip: {},
        xAxis: {
          type: 'value',
        },
        grid: {
          left: '5%', // 增加左侧留白，避免文字被遮挡
          right: '4%',
          top: '2%',
          containLabel: true,
          axisTick: {
            show: false, // Hide tick marks
          },
          axisLine: {
            show: false, // Hide axis line
          },
        },
        yAxis: {
          type: 'category',
          data: sortedCategories,
          axisTick: {
            show: false, // Hide tick marks
          },
          axisLine: {
            show: false, // Hide axis line
          },
        },
        series: [
          {
            data: sortedValues,
            barWidth: this.barWidth, // 设置柱子宽度为类目宽度的50%
            type: 'bar',
            itemStyle: {
              color: (params) => sortedColors[params.dataIndex],
            },
          },
        ],
      }
      this.chart.setOption(option, true)
    },
    resizeChart() {
      if (this.chart) {
        console.log('resizeChart')
        this.chart.resize()
      }
    },
    // 查看更多
    openDialog() {
      if (!this.isShowChart) return
      this.$emit('openDialog')
    },
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeChart)
    if (this.chart) {
      this.chart.dispose()
    }
  },
}
</script>

<style scoped lang="scss">
.RepairRanking {
  .isShowChart {
    // 禁止鼠标样式
    cursor: not-allowed !important;
    color: #999 !important;
  }
  width: 100%;
  height: 333px;
  min-width: 442px;
  flex-shrink: 0;
  flex: 1;
  padding: 20px;
  box-sizing: border-box;
  background: #f7f9fc;
  margin-right: 16px;
  border-radius: 4px;
  .RepairRanking_title {
    display: flex;
    align-items: center;
    position: relative;
    .more_dialog {
      position: absolute;
      right: 0;
      cursor: pointer;
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 14px;
      color: #207df5;
      line-height: 20px;
      text-align: left;
      font-style: normal;
    }
  }
  .title {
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
  .RepairRanking_chart {
    width: 100%;
    height: 100%;
  }
  .RepairRanking_table {
    display: flex;
    justify-content: space-between;
    align-items: center;

    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #868686;
    line-height: 20px;
    text-align: left;
    font-style: normal;
    margin-top: 5px;
  }
  .el-divider--horizontal {
    margin: 5px 0;
  }
}
</style>
