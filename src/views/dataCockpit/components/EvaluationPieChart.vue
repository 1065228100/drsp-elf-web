<template>
  <div class="EvaluationPieChart">
    <div class="EvaluationPieChart-title">
      <div class="title">验收指数统计</div>
      <div class="describe">
        <li v-for="item in describeList" :key="item">{{ item }}</li>
      </div>
    </div>
    <!-- 饼图 -->
    <div class="EvaluationPieChart-chart" v-show="isShowChart">
      <rate-pie-chart
        v-for="(item, index) in ratePieChartList"
        :key="index"
        ref="ratePieChart"
        :title="item.name"
        :data="item.options"
      />
      <!-- <rate-pie-chart ref="ratePieChart2" :title="'服务态度'" :data="options" />
      <rate-pie-chart ref="ratePieChart3" :title="'服务质量'" :data="options" /> -->
    </div>
    <no-data class="EvaluationPieChart-chart-nodata" v-show="!isShowChart" />
  </div>
</template>

<script>
import RatePieChart from './RatePieChart .vue'
import dataCockpit from '@/apis/dataCockpit'
import NoData from './NoData.vue'

export default {
  name: 'EvaluationPieChart',
  components: { RatePieChart, NoData },
  props: {
    parentParams: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      describeList: ['五星', '四星', '三星', '二星', '一星'],
      ratePieChartList: [{}, {}, {}]
    }
  },
  computed: {
    isShowChart() {
      return this.ratePieChartList.some((item) => {
        return item.options && item.options.length > 0
      })
    }
  },
  watch: {
    parentParams: {
      deep: true,
      handler(newVal) {
        if (!Array.isArray(newVal.tenantIds)) return
        this.qualityEvaluateFrequency()
      }
    }
  },
  created() {},
  mounted() {},
  methods: {
    initChart() {
      this.$nextTick(() => {
        this.$refs.ratePieChart.forEach((chart) => {
          chart.resizeChart() // 调用每个子组件的 initChart 方法
        })
      })
    },
    // qualityEvaluateFrequencyAPI
    async qualityEvaluateFrequency() {
      try {
        // this.$parent.loading = true
        const res = await dataCockpit.qualityEvaluateFrequencyAPI(this.parentParams)
        const ratePieChartList = res.map((element) => {
          return {
            name: element.name,
            options: element.starRatingStat
              .map((ele) => {
                // const name = this.getStarName(ele.star) // 使用独立的函数简化了代码
                return { name: ele.starDesc, value: ele.count }
              })
              .reverse() // 直接在map后调用reverse以避免额外的forEach遍历
          }
        })
        this.ratePieChartList = [...ratePieChartList]
        console.log(this.ratePieChartList)
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        // this.$parent.loading = false
      }
    },
    getStarName(star) {
      const starNames = {
        1: '一星 ',
        2: '二星 ',
        3: '三星 ',
        4: '四星 ',
        5: '五星 '
      }
      return starNames[star] || '' // 默认为空字符串，增加健壮性
    }
  }
}
</script>

<style scoped lang="scss">
.EvaluationPieChart {
  width: 100%;
  height: 414px;
  background: #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  padding: 20px;
  margin-bottom: 16px;
  .EvaluationPieChart-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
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
  .describe {
    display: flex;
    li {
      margin-left: 16px;
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 12px;
      color: #7f8ea4;
      line-height: 17px;
      text-align: left;
      font-style: normal;
      list-style-type: none;
      position: relative;
      padding-left: 20px;
    }
    li::before {
      content: '•';
      position: absolute;
      left: 0;
      font-size: 20px;
      top: -1px;
    }
    li:first-child::before {
      //    圆点颜色
      color: #4db9ff;
    }
    //   第二个
    li:nth-child(2)::before {
      color: #4d4eff;
    }
    //   第三个
    li:nth-child(3)::before {
      color: #ff754d;
    }
    // 最后一个
    li:last-child::before {
      color: #038a72;
    }
    // 倒数第二个
    li:nth-last-child(2)::before {
      color: #ffc456;
    }
  }
  .EvaluationPieChart-chart {
    margin-top: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .EvaluationPieChart-chart-nodata {
    text-align: center !important;
  }
}
</style>
