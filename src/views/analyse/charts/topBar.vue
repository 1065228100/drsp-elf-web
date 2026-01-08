<template>
  <div class="jzyd-chart-pie">
    <div class="chart-content">
      <div class="chart-ref" ref="echartsRef" />
    </div>
  </div>
</template>

<script>
import * as $echarts from 'echarts'

export default {
  name: 'chartPie',
  props: [],
  data() {
    return {
      echarts: null,
      options: {},
      timer: null
    }
  },
  computed: {
    sidebar() {
      return this.$store.state.app.sidebar.opened
    }
  },
  watch: {
    sidebar() {
      this.onPageResize()
    }
  },
  created() {},
  mounted() {
    window.addEventListener('resize', this.onPageResize)
    if (!this.echarts) {
      this.echarts = $echarts.init(this.$refs['echartsRef'])
    }
  },
  methods: {
    getChartOption(pieData, total) {
      let yLabel = pieData.map((x) => {
        return `${x.name}`
      })
      let yData = pieData.map((x) => {
        return x.num
      })
      return {
        color: '#719DF7',
        grid: {
          left: '5%',
          right: '10%',
          bottom: '10%',
          top: '10%',
          containLabel: true
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'none'
          },
          formatter: function(params) {
            return (
              // params[0].name +
              // '<br/>' +
              "<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:#719DF7'></span>" +
              // params[0].seriesName +
              // ' : ' +
              params[0].value
              //+ ' <br/>'
            )
          }
        },
        xAxis: {
          show: true,
          type: 'value',
          axisLabel: {
            show: true,
            margin: 15,
            textStyle: {
              color: 'rgba(0, 0, 0, 0.45)',
              fontSize: 12,
              fontFamily: 'PingFang SC'
            }
          },
          axisTick: {
            show: false
          },
          axisLine: {
            show: false
          }
        },
        yAxis: [
          {
            type: 'category',
            inverse: true,
            axisLabel: {
              show: true,
              margin: 15,
              textStyle: {
                color: 'rgba(0, 0, 0, 0.45)',
                fontSize: 14,
                fontFamily: 'PingFang SC'
              }
            },
            splitLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLine: {
              show: true,
              lineStyle: {
                color: '#E8E8E8'
              }
            },
            data: yLabel
          }
        ],
        series: [
          {
            name: '数据',
            type: 'bar',
            color: '#4086FF',
            zlevel: 1,
            barWidth: 8,
            data: yData,
            showBackground: false,
            label: {
              normal: {
                show: false
              }
            },
            itemStyle: {
              emphasis: {
                barBorderRadius: 4
              },
              normal: {
                barBorderRadius: 4
              }
            }
          }
        ]
      }
    },
    chartPie(leftData, total) {
      this.options = this.getChartOption(leftData, total)
      this.echarts.setOption(this.options)
    },
    onPageResize() {
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        if (this.echarts) {
          this.echarts.resize()
        }
      }, 500)
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.onPageResize)
  }
}
</script>

<style scoped lang="scss">
.jzyd-chart-pie {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;

  .chart-content {
    height: 100%;
    flex: 3;
    display: flex;
    align-items: center;
    position: relative;
    .chart-ref {
      height: 100%;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .slot-content {
      position: absolute;
      width: 30%;
      height: 20%;
      left: 35%;
      top: 40%;
      text-align: center;
    }
  }
  .chart-legend {
    flex: 2;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    .label-line {
      white-space: nowrap; /* 不换行 */
      overflow: hidden;
      text-overflow: ellipsis;
      padding: 0.1rem 0;
      font-size: 0.18rem;
      display: flex;
      align-items: center;
      .tip {
        height: 8px;
        width: 8px;
        border-radius: 4px;
        border: 2px solid;
      }
      .line-item {
        margin-left: 8px;
      }
    }
  }
}
</style>
