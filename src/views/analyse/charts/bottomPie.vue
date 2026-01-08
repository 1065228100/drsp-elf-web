<template>
  <div class="jzyd-chart-pie">
    <div class="chart-content">
      <div class="chart-ref" ref="echartsRef" />
    </div>
  </div>
</template>

<script>
import * as $echarts from 'echarts'
const colors = ['#56A5F3', '#8D7BEA', '#0FBC67', '#9130F3', '#FFBD08', '#00BEFF', '#0353E9']
function group(string, step) {
  let r = []
  for (let i = 0, len = string.length; i < len; i += step) {
    r.push(string.substr(i, i + step))
  }
  return r
}
const chartOption = (pieData, label, pieRange) => {
  let datas = pieData.map((x) => {
    return {
      name: x.item,
      value: x.count
    }
  })
  let selectedData = {}
  for (let i = 0; i < datas.length; i++) {
    selectedData[datas[i].name] = datas[i].value > 0
  }
  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#365e6a',
      borderColor: 'rgba(0,0,0,0)',
      textStyle: { color: '#fff' }
    },
    legend: {
      bottom: '20',
      orient: 'horizontal',
      itemHeight: 12,
      itemWidth: 12,
      icon: 'circle',
      data: datas,
      selectedMode: false,
      selected: selectedData,
      // formatter: (e) => {
      //   var ratio = 0,
      //     value = 0
      //   if (pieData.length > 0) {
      //     pieData.forEach((ele) => {
      //       if (e == ele.item) {
      //         ratio = (ele.ratio * 100).toFixed(0)
      //         value = ele.count
      //       }
      //     })
      //   }
      //   let arr = ['{a|' + e + '：' + '}', '{b|' + ratio + '%}', '{c|' + value + '个}']
      //   return arr.join(' ')
      // },
      textStyle: {
        //图例文字的样式
        rich: {
          a: {
            // width: 50,
            align: 'left',
            fontSize: 12
          },
          b: {
            // width: 40,
            align: 'right',
            fontSize: 12
          },
          c: {
            // width: 40,
            align: 'right',
            fontSize: 12
          }
        }
      }
    },
    color: colors,
    series: [
      {
        name: label,
        type: 'pie',
        radius: pieRange,
        avoidLabelOverlap: true,
        itemStyle: {
          borderColor: 'rgba(255,255,255,0)',
          borderWidth: 2
        },
        center: ['20%', '45%'],
        labelLine: {
          length: 15,
          length2: 20,
          show: true,
          color: '#00ffff',
          fontSize: 15
        },
        label: {
          show: true,
          formatter: function(params) {
            let percent = 0
            let total = 0
            for (let i = 0; i < datas.length; i++) {
              total += datas[i].value
            }
            percent = ((params.value / (total || 1)) * 100).toFixed(0)
            // if (params.name !== '') {
            //   let name = params.name.length > 10 ? group(params.name, params.name.length / 2).join('\n') : params.name
            //   return name + '\n\n' + params.value + ' (' + percent + '%)'
            // }
            return percent + '%'
          },
          fontSize: 13,
          position: 'outside'
        },
        data: datas
      }
    ]
  }
}

export default {
  name: 'chartPie',
  props: {
    pieRange: { type: Array, default: () => ['55%', '85%'] },
    label: String
  },
  data() {
    return {
      echarts: null,
      pieData: null,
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
  mounted() {
    window.addEventListener('resize', this.onPageResize)
    if (!this.echarts) {
      this.echarts = $echarts.init(this.$refs['echartsRef'])
    }
  },
  methods: {
    chartPie(pieData) {
      this.pieData = pieData
      const options = chartOption(this.pieData, this.label, this.pieRange)
      this.echarts.setOption(options)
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
