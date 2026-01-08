<template>
  <div class="app-container main-page monitor-process-page contentSetting" v-loading="loading">
    <!-- 网点机构 -->
    <list-with-tenant
      class="treeBox"
      placeholder="请输入机构名称查询"
      ref="orgTree"
      @selectOrg="selectOrg"
      @onCollapse="changeCollapse"
    />
    <!-- 网点机构 -->
    <!-- 右侧 -->
    <div class="page-content">
      <!-- 标题 -->
      <title-line title="服务效率统计概览" />
      <!-- 标题 -->
      <!-- 时间选择 -->
      <time-picker @reset="reset" @search="search" :isSHowSwitch="false" />
      <!-- 时间选择 -->
      <!-- 数据概览 -->
      <data-overview :dataOverviewList="dataOverviewList" />
      <!-- 数据概览 -->
      <div style="display: flex; margin-bottom: 20px">
        <radar-chart :chartData="radarData"></radar-chart>
        <order-trend
          yAxisName="超时率%"
          axisLabel="%"
          @change="changeTrend"
          ref="orderTrend"
          :xAxisDataList="xAxisDataList"
          :chartData="chartData"
          title="超时率趋势"
        />
      </div>
      <!-- 超时 -->
      <bar-chart
        ref="barChart"
        :chartData="barChartData"
        @change="selectChangeRatio"
        yAxisUnit="%"
        yAxisTitle="超时率 %"
      />
      <bar-chart
        ref="barChart1"
        @change="selectChangeFreq"
        :showPopover="true"
        :chartData="barChartData1"
        title="服务商平均超时次数"
        subTextColor="#207DF5"
        :barColors="barColors"
        yAxisTitle="平均超时次数 "
      />
      <!-- 超时 -->
    </div>
    <!-- 右侧 -->
  </div>
</template>

<script>
import { orderTypeList } from '@/utils/enum'
import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import TitleLine from './components/titleLine.vue'
import TimePicker from './components/TimePicker.vue'
import DataOverview from './components/DataOverview.vue'
import Ranking from './components/Ranking.vue'
import CompleteStatistics from './components/CompleteStatistics.vue'
import OrderTrend from './components/OrderTrend.vue'
import RankingBranches from './components/RankingBranches.vue'
import RepairRanking from './components/RepairRanking.vue'
import RadarChart from './components/RadarChart.vue'
import BarChart from './components/BarChart.vue'
import dataCockpit from '@/apis/dataCockpit'
import ListWithTenant from './components/listWithTenant'
export default {
  name: 'serviceEfficiency',
  components: {
    OrgTree,
    TitleLine,
    TimePicker,
    DataOverview,
    Ranking,
    CompleteStatistics,
    OrderTrend,
    RankingBranches,
    RepairRanking,
    RadarChart,
    BarChart,
    ListWithTenant,
  },
  props: {},
  data() {
    return {
      orderTypeList,
      orderType: '', // 工单类型
      dataOverviewList: [
        {
          num: 0,
          name: '超时次数',
          popover: '本页所有数据均不含已终止单',
        },
        {
          num: 0,
          name: '超时工单（个）',
        },
        {
          num: 0,
          name: '平均超时率（%）',
          popover: '超时率=超时工单数/工单总数',
        },
      ],
      radarData: {
        values: [],
        maxValues: [],
      },
      xAxisDataList: [],
      chartData: {
        legendData: [],
        seriesData: [],
      },

      chooseType: 3,
      queryParams: {}, // 查询参数
      barChartData: [],
      barChartData1: [],
      barColors: [
        { offset: 0, color: '#43B4FB' },
        { offset: 1, color: '#207DF5' },
      ],
      loading: false,
    }
  },
  computed: {},
  watch: {
    queryParams: {
      deep: true,
      handler(newVal, oldVal) {
        if (!Array.isArray(newVal.tenantIds)) return
        // console.log(newVal)
        this.timeoutOverviewAPI()
        this.providerRatioAPI()
        this.providerFreqAPI()
      },
    },
  },
  created() {},
  methods: {
    // 机构函数
    async selectOrg(e) {
      this.$set(this.queryParams, 'tenantIds', e.providerTenantId === '' ? [] : [e.providerTenantId])
    },

    search(chooseParams) {
      const { planTime, queryTimeType } = chooseParams
      // chooseType: 1 本周 2 本月 3 本季度 4 本年
      // this.xAxisDataList = xAxisDataList
      const dataParams = {
        startTime: planTime[0],
        endTime: planTime[1],
        queryTimeType,
      }
      this.queryParams = { ...this.queryParams, ...dataParams }
      this.$nextTick(() => {
        this.$refs.orderTrend.renderChart()
      })
    },
    // 工单切换
    selectChangeRatio(orderType) {
      // this.$set(this.queryParams, 'orderType', orderType)
      console.log('服务商超时率')
      this.providerRatioAPI()
    },
    // 工单切换
    selectChangeFreq(orderType) {
      // this.$set(this.queryParams, 'orderType', orderType)
      console.log('服务商平均超时次数')
      this.providerFreqAPI()
    },
    // 查看更多
    openDialog() {
      console.log('查看更多')
    },

    // 趋势图改变
    changeTrend(orderType) {
      console.log(orderType)
    },
    changeCollapse() {
      console.log('changeCollapse')
      this.$nextTick(() => {
        setTimeout(() => {
          this.$refs.orderTrend.chart.resize()
          this.$refs.barChart.chart.resize()
          this.$refs.barChart1.chart.resize()
        }, 200)
      })
    },
    // 重置
    reset() {
      this.$set(this.queryParams, 'tenantIds', '')
      // this.$refs.orgTree.treeData = [...this.$refs.orgTree.treeData]
      this.$refs.orgTree.getOrgAllChildrenTree()
      this.$refs.barChart.orderType = ''
      this.$refs.barChart1.orderType = ''
    },
    // 数据概览  超时统计  超时率趋势  API
    async timeoutOverviewAPI() {
      // timeoutOverviewAPI
      try {
        this.loading = true
        const { avgTimeoutRatio, timeoutNum, timeoutOrderNum, timeoutStat, timeoutTrend } =
          await dataCockpit.timeoutOverviewAPI(this.queryParams)
        // 数据概览
        this.$set(this.dataOverviewList[0], 'num', timeoutNum)
        this.$set(this.dataOverviewList[1], 'num', timeoutOrderNum)
        this.$set(this.dataOverviewList[2], 'num', avgTimeoutRatio)
        console.log('雷达图', timeoutStat)
        // this.radarData.values = []
        this.radarData.values = [...timeoutStat.values()].map((item) => item.timeOutNum)
        this.radarData.maxValues = [...timeoutStat.values()].map((item) => item.total)
        console.log('趋势图', timeoutTrend)
        this.getOrderProviderTrend(timeoutTrend)
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    /***** 折线图数据 ******/
    async getOrderProviderTrend(result) {
      const workDailyOrderList = [] //右侧折线图
      const dateList = [] //右侧折线图日期
      result.forEach((item, index) => {
        const _arr = { name: item.name, data: [] }
        item.trendStat.forEach((trendItem, trendIndex) => {
          index == 0 && dateList.push(trendItem.name)
          _arr.data.push(
            trendItem.timeoutNum === 0 || trendItem.orderNum === 0
              ? 0
              : Math.trunc((trendItem.timeoutNum / trendItem.orderNum) * 100)
          )
        })
        workDailyOrderList.push(_arr)
      })
      workDailyOrderList.sort((a, b) => {
        return Number(a.name) - Number(b.name)
      })
      this.xAxisDataList = dateList
      // 根据 name的值修改Name [0：全部，1:维修单、2:工程单、3:巡检单、4:事项单
      workDailyOrderList.forEach((item, index) => {
        // item.name= this.orderTypeList[index].label
        if (item.name === '0') item.name = ''
        this.orderTypeList.forEach((ele) => {
          if (item.name == ele.key) {
            item.name = ele.label
          }
        })
      })

      const legendData = workDailyOrderList.map((item) => item.name)
      this.chartData.legendData = legendData
      this.chartData.seriesData = workDailyOrderList
      console.log(this.chartData)
    },
    // 雷达图

    // 服务商超时次数统计（柱状图）API
    async providerRatioAPI() {
      try {
        this.loading = true
        const orderType = this.$refs.barChart.orderType
        const data = await dataCockpit.providerRatioAPI({ ...this.queryParams, orderType })
        console.log(data)
        // 假设 this.barChartData 是 Vue 组件的一个数据属性
        this.barChartData = data.map((orderData) => {
          // 防止除以零导致的错误
          const value =
            orderData.timeoutOrderNum === 0 || orderData.totalOrderNum === 0
              ? 0
              : Math.trunc((orderData.timeoutOrderNum / orderData.totalOrderNum) * 100)
          return {
            name: orderData.providerName,
            value: value,
          }
        })

        // 确保 this.barChartData 是在 Vue 组件的数据属性中被正确设置
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 服务商超时次数统计 (柱状图)API
    async providerFreqAPI() {
      try {
        this.loading = true
        const orderType = this.$refs.barChart1.orderType
        const data = await dataCockpit.providerFreqAPI({ ...this.queryParams, orderType })

        this.barChartData1 = data.map((orderData) => {
          return {
            name: orderData.providerName,
            value: orderData.timeoutFreqNum,
          }
        })
        console.log(this.barChartData1)
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding: 0;
  overflow: hidden;
  display: flex;

  .centered-tabs {
    width: 257px;
    /* 可以根据需要调整容器宽度 */
    display: flex;
    justify-content: center;
    padding: 16px;
  }

  .custom-tabs {
    width: 257px;

    /* 设置整个 el-tabs 宽度 */
    /deep/ .el-tabs__nav {
      display: flex;
      justify-content: center;
    }

    /deep/ .el-tabs__item {
      flex: 1;
      text-align: center;
      width: auto;
      /* 确保 el-tab 的宽度随内容自适应 */
      min-width: 100px;
      /* 设定最小宽度，避免过小 */
    }

    /deep/ .el-tabs__header {
      padding: 0 16px;
    }
  }

  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;

    .title-line {
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ddd;

      .title {
        font-size: 17px;
        font-weight: bold;
      }
    }
  }
}
.ranking_branches {
  width: 442px;
  height: 333px;
  background: #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  padding: 20px;
  .ranking_branches_choose_title {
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
  .el-divider--horizontal {
    margin: 9px 0;
  }
}
</style>
