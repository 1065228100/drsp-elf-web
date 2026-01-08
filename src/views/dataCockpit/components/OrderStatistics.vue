<template>
  <div class="OrderStatistics" :style="styleString">
    <div style="display: flex; justify-content: space-between; align-items: center">
      <div class="title">
        {{ title }}
      </div>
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

    <el-divider></el-divider>
    <div ref="pieChart" class="pie-chart" v-show="isShowChart"></div>
    <no-data v-show="!isShowChart" />
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { orderTypeList } from '@/utils/enum'
import NoData from './NoData.vue'
export default {
  name: 'OrderStatistics',
  components: { NoData },
  props: {
    isShowSelect: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '工单整体统计'
    },
    styleString: {
      type: String,
      default: ''
    },
    selecttatus: {
      // 选择状态：全部，维修单，巡检单，工程单，事项单
      type: String,
      default: ''
    },
    data: {
      // 饼图数据
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      orderTypeList,
      orderType: '',
      chart: null
    }
  },
  computed: {
    // total  data的value相加
    total() {
      return this.data.reduce((acc, cur) => {
        return acc + cur.value
      }, 0)
    },
    isShowChart() {
      return this.data && this.data.length > 0
    }
  },
  watch: {
    data: {
      deep: true,
      handler(newVal, oldVal) {
        this.initChart()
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
  created() {},
  mounted() {
    this.chart = echarts.init(this.$refs.pieChart)
    // this.initChart()
  },
  methods: {
    initChart() {
      // this.chart = echarts.init(this.$refs.pieChart)
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/> | {b} : {c} ({d}%)'
        },
        legend: {
          top: 'center',
          right: '5%',
          orient: 'vertical', // 垂直排列
          align: 'left',
          icon: 'circle',
          backgroundColor: 'rgba(255, 255, 255, 0.8)', // 图例背景色
          itemHeight: 8,
          itemWidth: 8,
          padding: [25, 20, 25, 20],
          type: 'scroll',
          formatter: (name) => {
            // 添加
            let total = 0
            let target

            if (!name) return ''
            if (name.length > 10) {
              //10是截取的字符串长度，根据你的情况调整数值
              name = name.slice(0, 10) + '...'
            }

            for (let i = 0; i < this.data.length; i++) {
              total += this.data[i].value
              if (this.data[i].name === name) {
                target = this.data[i].value
              }
            }
            var arr = [
              '{a|' + name + '}',
              ' |',
              '{b|' + target + '}',
              total !== 0 ? '{c|' + ((target / total) * 100).toFixed(0) + '%}' : ''
            ]
            return arr.join(' ')
          },
          textStyle: {
            // 添加
            padding: [8, 8, 8, 8],
            rich: {
              a: {
                fontSize: 15
                // width: 10,
                // verticalAlign: 'bottom' // 新增，使文本垂直居中
              },
              b: {
                fontSize: 15,
                width: 50,
                color: '#c1c1c1',
                // 文字靠右对齐
                // left: 'center',
                align: 'right'
                // verticalAlign: 'bottom' // 新增，使文本垂直居中
              },
              c: {
                fontSize: 15,
                color: '#c1c1c1'
                // verticalAlign: 'bottom' // 新增，使文本垂直居中
              }
            }
          }
        },

        series: [
          {
            name: '工单整体统计',
            type: 'pie',
            radius: ['40%', '55%'],
            center: ['21%', '50%'],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: false,
                fontSize: '18',
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            itemStyle: {
              color: function (params) {
                var colorList = {
                  维修单: '#4EB584',
                  巡检单: '#FFC456',
                  工程单: '#4DB9FF',
                  事项单: '#FF754D',
                  值守单: '#0065C0'
                }
                return colorList[params.name]
              }
            },
            data: this.data,
            label: {
              show: true,
              position: 'center',
              formatter: (params) => {
                // 动态获取 title 和 subtext

                // 使用换行符 '\n' 来实现多行文本
                return `{a|${this.total}}\n{b|${this.selecttatus}}`
              },
              rich: {
                // 可选：定义富文本样式，如颜色、字体大小等
                a: {
                  color: '#222222',
                  lineHeight: 40,
                  align: 'center',
                  fontSize: 40
                },
                b: {
                  color: '#494F57',
                  lineHeight: 20,
                  align: 'center',
                  fontSize: 20
                }
              }
            },
            labelLine: {
              show: false
            }
          }
        ],
        color: [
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
      }
      this.chart.setOption(option, true)
      window.addEventListener('resize', () => {
        this.chart.resize()
      })
    },
    selectChange() {
      this.$emit('change', this.orderType)
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.initChart)
  }
}
</script>

<style scoped lang="scss">
.OrderStatistics {
  min-width: 442px;
  height: 273px;
  background: #f7f9fc;
  flex: 1;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  padding: 20px;
  margin-bottom: 16px;
  .title {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: #222222;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    position: relative;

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
  .pie-chart {
    width: 100%;
    height: 90%;
  }
}
.el-divider--horizontal {
  margin: 9px 0;
}
</style>
