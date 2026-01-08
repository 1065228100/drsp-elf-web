<template>
  <div ref="rateChart" class="pie-chart"></div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  props: {
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Array,
      default: () => [],
    },
  },
  watch: {
    data: {
      deep: true,
      handler(newVal) {
        this.initChart()
        this.resizeChart()
      },
    },
  },
  data() {
    return {
      chart: null,
    }
  },
  computed: {},
  mounted() {
    // this.initChart()
    this.chart = echarts.init(this.$refs.rateChart)
    window.addEventListener('resize', this.resizeChart)
  },
  methods: {
    initChart() {
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b} : {c} ({d}%)',
        },
        legend: {
          type: '',
          orient: 'horizontal',
          bottom: '10px',
          left: 'center',
          itemHeight: 8,
          itemWidth: 8,
          icon: 'circle',
          backgroundColor: '#F9F9F9', // 图例背景色
          padding: [10, 20, 10, 20],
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
            var arr = ['{a|' + name + '}', '{b|' + target + '}', '   ']
            return arr.join('')
          },
          textStyle: {
            // 添加
            padding: [8, 8, 8, 8],

            rich: {
              a: {
                fontSize: 15,
                // width: 80
                // verticalAlign: 'left' // 新增，使文本垂直居中
              },
              b: {
                fontSize: 18,
                width: 60,
                verticalAlign: 'middle', // 新增，使文本垂直居中
                align: 'right',
                color: '#c1c1c1',
              },
            },
          },
        },
        series: [
          {
            name: this.title,
            type: 'pie',
            radius: ['40%', '60%'],
            center: ['50%', '35%'],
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
                return `{a|${this.title}}`
              },
              rich: {
                // 可选：定义富文本样式，如颜色、字体大小等
                a: {
                  color: '#222222',
                  lineHeight: 40,
                  align: 'center',
                  fontSize: 20,
                },
                b: {
                  color: '#494F57',
                  lineHeight: 20,
                  align: 'center',
                  fontSize: 20,
                },
              },
            },
          },
        ],
        color: ['#4DB9FF', '#4D4EFF', '#FF754D', '#FFC456', '#038A72'],
      }
      this.chart.setOption(option, true)
      window.addEventListener('resize', () => {
        this.chart.resize()
      })
    },
    resizeChart() {
      if (this.chart) {
        console.log('resizeChart')
        this.chart.resize()
      }
    },
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeChart)
  },
}
</script>

<style scoped>
.pie-chart {
  /* min-width: 336px; */
  /* flex: 1; */
  flex-shrink: 0;
  width: 30%;
  /* width: 336px; */
  height: 332px;
  background: #ffffff;
  /* background: #f7f9fc; */
  border-radius: 4px;
}
</style>
