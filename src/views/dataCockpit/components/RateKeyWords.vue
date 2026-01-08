<template>
  <div class="RateLevel">
    <div class="title">验收关键词</div>
    <el-divider></el-divider>
    <div v-show="isShowChart" id="wordCloudChart" ref="wordCloudChart" style="width: 100%; height: 180px"></div>
    <no-data v-show="!isShowChart" />
  </div>
</template>

<script>
import * as echarts from 'echarts'
import 'echarts-wordcloud'
import NoData from './NoData.vue'
export default {
  components: { NoData },
  name: 'RateKeyWords',
  props: {
    wordCloudData: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      chart: null
    }
  },
  watch: {
    wordCloudData: {
      deep: true,
      handler(newVal) {
        this.initChart()
      }
    },
    isShowChart(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.resizeChart()
        })
      }
    }
  },
  computed: {
    isShowChart() {
      return this.wordCloudData.length > 0
    }
  },
  mounted() {
    this.chart = echarts.init(this.$refs.wordCloudChart)
    window.addEventListener('resize', this.resizeChart)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeChart)
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    initChart() {
      const wordCloudData = JSON.parse(JSON.stringify(this.wordCloudData))
      const data = wordCloudData.sort((a, b) => {
        return b.value - a.value
      })

      const option = {
        tooltip: {
          formatter(item) {
            // console.log('item', item);
            // 函数：超过100个字截取添加<br/>后面的超过继续添加
            function getText(str) {
              let text = ''
              if (str.length > 50) {
                text = str.substring(0, 50) + '<br/> ' + getText(str.substring(50))
              } else {
                text = str
              }
              return text
            }
            return `${getText(item.name)}<br/> ${item.value}次`
          }
        },
        series: [
          {
            type: 'wordCloud',
            shape: 'rectangle', // 可以是 circle 或 rectangle
            sizeRange: [12, 28],
            rotationRange: [0, 0],
            rotationStep: 45,
            drawOutOfBound: true,
            gridSize: 8,
            width: '100%',
            height: '100%',
            data,
            wordWrap: true,
            textStyle: {
              color: (v) => {
                switch (true) {
                  case v.dataIndex <= 4:
                    return '#F76B1C'
                  case 5 < v.dataIndex && v.dataIndex <= 7:
                    return '#DA7A00'
                  default:
                    return '#999999'
                }
              }
            }
          }
        ]
      }
      this.chart.setOption(option)
    },
    resizeChart() {
      if (this.chart) {
        console.log('resizeChart')
        this.chart.resize()
      }
    }
  }
}
</script>

<style scoped lang="scss">
.RateLevel {
  width: 416px;
  flex: 1;
  height: 271px;
  margin-left: 16px;
  background: linear-gradient(180deg, rgba(255, 162, 61, 0) 0%, rgba(250, 202, 88, 0.08) 100%), #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  padding: 20px;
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
}
.el-divider--horizontal {
  margin: 9px 0;
  margin-bottom: 29px;
}
</style>
