<template>
  <div ref="pieChart" class="pie-chart"></div>
  <!-- <el-empty v-else description="描述文字"></el-empty> -->
</template>

<script>
import * as echarts from 'echarts'

export default {
  props: {
    title: {
      // 默认标题
      type: String,
      default: '服务商超时率',
    },
    selecttatus: {
      // 选择状态：全部，维修单，巡检单，工程单，事项单
      type: String,
      default: '',
    },

    data: {
      // 饼图数据
      type: Array,
      default: () => [],
    },
    legend: {
      type: Object,
      default: () => {},
    },
    total: {
      type: Number,
      default: 0,
    },
  },
  mounted() {
    this.initChart()
  },
  methods: {
    initChart() {
      const chart = echarts.init(this.$refs.pieChart)
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/> | {b} : {c} ({d}%)',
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
              '|',
              '{b|' + target + '}',
              '{c|' + ((target / total) * 100).toFixed(2) + '%}',
            ]
            return arr.join('  ')
          },
          textStyle: {
            // 添加
            padding: [8, 8, 8, 8],
            rich: {
              a: {
                fontSize: 15,
                // width: 10,
                // verticalAlign: 'bottom' // 新增，使文本垂直居中
              },
              b: {
                fontSize: 15,
                width: 50,
                color: '#c1c1c1',
                // verticalAlign: 'bottom' // 新增，使文本垂直居中
              },
              c: {
                fontSize: 15,
                color: '#c1c1c1',
                // verticalAlign: 'bottom' // 新增，使文本垂直居中
              },
            },
          },
        },

        series: [
          {
            name: this.title,
            type: 'pie',
            radius: ['50%', '70%'],
            center: ['20%', '50%'],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: 'center',
            },
            emphasis: {
              label: {
                show: false,
                fontSize: '18',
                fontWeight: 'bold',
              },
            },
            labelLine: {
              show: false,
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
                  fontSize: 40,
                },
                b: {
                  color: '#494F57',
                  lineHeight: 20,
                  align: 'center',
                  fontSize: 20,
                },
              },
            },
            labelLine: {
              show: false,
            },
          },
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
          '#85BBFF',
        ],
      }
      chart.setOption(option)
      window.addEventListener('resize', () => {
        chart.resize()
      })
    },
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.initChart)
  },
}
</script>

<style scoped>
.pie-chart {
  width: 100%;
  height: 100%;
}
</style>
