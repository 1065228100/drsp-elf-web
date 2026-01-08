<template>
  <div class="BarChart">
    <div class="BarChart-title">
      <div class="title">
        {{ title }}
        <el-popover
          v-if="showPopover"
          class="popover-img"
          placement="top-start"
          trigger="hover"
          content="平均超时次数=超时次数/工单数"
        >
          <template #reference>
            <img class="popover-img" src="../../../assets/imgs/dataCockpit/popover.png" alt="" />
          </template>
        </el-popover>
      </div>
      <el-select
        style="width: 100px; margin-right: 10px"
        size="small"
        v-model="orderType"
        placeholder="请选择事项单"
        @change="selectChange()"
      >
        <el-option v-for="item in orderTypeList" :key="item.key" :label="item.label" :value="item.key"></el-option>
      </el-select>
    </div>
    <el-divider></el-divider>
    <div v-show="isShowChart" ref="BarChart" style="width: 100%; height: 90%"></div>
    <no-data v-show="!isShowChart" />
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { orderTypeList } from '@/utils/enum'
import NoData from './NoData.vue'
export default {
  components: { NoData },
  name: 'BarChart',
  props: {
    chartData: {
      type: Array,
      required: true,
    },
    title: {
      type: String,
      default: '服务商超时率',
    },
    yAxisUnit: {
      type: String,
      default: '',
    },
    barColors: {
      type: Array,
      default: () => [
        { offset: 0, color: '#FFAD84' },
        { offset: 1, color: '#FF754D' },
      ],
    },
    yAxisTitle: {
      type: String,
      default: '',
    },
    subTextColor: {
      type: String,
      default: '#ff0000',
    },
    showPopover: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      chart: null,
      orderTypeList,
      orderType: '',
    }
  },
  mounted() {
    // this.initChart()
    window.addEventListener('resize', this.handleResize)
  },
  watch: {
    chartData: {
      handler() {
        this.initChart()
      },
      deep: true,
    },
    isShowChart(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.handleResize()
        })
      }
    },
  },
  computed: {
    max() {
      if (this.yAxisUnit) return 100
      return Math.max(...this.chartData.map((item) => item.value))
    },
    isShowChart() {
      return this.chartData.length > 0
    },
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    truncateName(name) {
      const maxLength = 5 // Set your max length
      return name.length > maxLength ? name.substring(0, maxLength) + '...' : name
    },
    initChart() {
      this.chart = echarts.init(this.$refs.BarChart)
      const truncatedNames = this.chartData.map((item) => item.name)
      const values = this.chartData.map((item) => item.value)

      const option = {
        title: {
          subtext: this.yAxisTitle,
          padding: [0, 0, 0, 15],
          subtextStyle: {
            color: this.subTextColor, // 设置subtext的颜色为红色
          },
        },
        grid: {
          left: '10%', // Adjust this value to set the left padding
          // right: '10%', // Adjust this value to set the right padding
          bottom: '10%', // Adjust this value to set the bottom padding
          // top: '10%', // Adjust this value to set the top padding
        },
        xAxis: {
          type: 'category',
          data: truncatedNames,
          axisTick: {
            show: false, // Hide tick marks
          },
          axisLine: {
            show: false, // Hide axis line
          },
        },
        yAxis: {
          type: 'value',
          max: this.max,
          axisLabel: {
            formatter: (value) => `${value} ${this.yAxisUnit}`,
          },
          axisTick: {
            show: false, // Hide tick marks
          },
          axisLine: {
            show: false, // Hide axis line
          },
        },
        series: [
          {
            data: values,
            barWidth: '24', // 设置柱子宽度为类目宽度的50%
            type: 'bar',
            itemStyle: {
              color: '#FF6B6B',
            },
            label: {
              show: true,
              position: 'top',
              formatter: (params) => `${params.value} ${this.yAxisUnit}`,
            },
            itemStyle: {
              color: (params) => {
                return new echarts.graphic.LinearGradient(0, 0, 0, 1, this.barColors)
              },
            },
          },
        ],
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow',
          },
          formatter: (params) => {
            return this.yAxisUnit ? params[0].data + '%' : params[0].data + ''
          },
        },
      }

      this.chart.setOption(option)
    },
    handleResize() {
      if (this.chart) {
        this.chart.resize()
      }
    },
    selectChange() {
      this.$emit('change', this.orderType)
    },
  },
}
</script>

<style scoped lang="scss">
.BarChart {
  width: 100%;
  height: 375px;
  background: #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  padding: 20px;
  margin-bottom: 16px;
  .popover-img {
    width: 18px;
    height: 18px;
    position: relative;
    top: 2px;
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
    margin: 9px 0;
  }
  .BarChart-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
/* Style adjustments */
</style>
