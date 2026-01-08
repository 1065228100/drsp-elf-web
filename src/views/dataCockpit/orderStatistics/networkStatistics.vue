<template>
  <div class="app-container main-page monitor-process-page contentSetting" v-loading="loading">
    <!-- 网点机构 -->
    <!-- <CustomerTree
      class="treeBox"
      ref="customerTree"
      @selectCustomer="selectCustomer"
      @onCollapse="changeCollapse"
      placeholder="请输入机构名称查询"
    /> -->
    <org-tree
      class="treeBox"
      ref="customerTree"
      @selectCustomer="selectCustomer"
      @onCollapse="changeCollapse"
      placeholder="请输入机构名称查询"
    />
    <!-- 网点机构 -->
    <!-- 右侧 -->
    <div class="page-content">
      <!-- 标题 -->
      <title-line title="工单统计概览" />
      <!-- 标题 -->
      <!-- 时间选择 -->
      <time-picker @reset="reset" @search="search" :isSHowSwitch="true" />
      <!-- 时间选择 -->
      <!-- 数据概览 -->
      <data-overview :dataOverviewList="dataOverviewList" />
      <!-- 数据概览 -->
      <div style="display: flex">
        <div class="flex-space-between" style="flex-direction: column">
          <!-- 工单整体统计 -->
          <order-statistics ref="OrderStatistics" :data="optiongs" selecttatus="全部" />

          <!-- 工单整体统计 -->
          <!-- 网点排行榜 -->
          <ranking-branches
            ref="RankingBranches"
            @change="selectChange"
            :options="ranList"
            @openDialog="openDialog"
          ></ranking-branches>
          <!-- 网点排行榜 -->
        </div>
        <!-- 工单完成统计 -->
        <complete-statistics :completeStatisticsList="completeStatisticsList" />
        <!-- 工单完成统计 -->
      </div>
      <!-- 趋势 -->
      <order-trend
        @change="changeTrend"
        :isShowSelect="true"
        ref="orderTrend"
        :xAxisDataList="xAxisDataList"
        :chartData="chartData"
      />
      <!-- 趋势 -->
    </div>
    <!-- 右侧 -->
    <data-list-dialog :parentParams="queryParams" @closedDialog="closedDialog" :dialogVisible="dataListDialogVisible" />
  </div>
</template>

<script>
import { orderTypeList } from '@/utils/enum'
import TitleLine from '../components/titleLine.vue'
import TimePicker from '../components/TimePicker.vue'
import DataOverview from '../components/DataOverview.vue'
import OrderStatistics from '../components/OrderStatistics'
import Ranking from '../components/Ranking.vue'
import CompleteStatistics from '../components/CompleteStatistics.vue'
import OrderTrend from '../components/OrderTrend.vue'
import RankingBranches from '../components/RankingBranches.vue'
import DataListDialog from '../components/DataListDialog.vue'
import dataCockpit from '@/apis/dataCockpit'
import CustomerTree from '@/components/orgTree/customerTree.vue' // 网点
import OrgTree from '../components/OrgTree'
export default {
  name: 'networkStatistics',
  components: {
    TitleLine,
    TimePicker,
    DataOverview,
    OrderStatistics,
    Ranking,
    CompleteStatistics,
    OrderTrend,
    RankingBranches,
    DataListDialog,
    CustomerTree,
    OrgTree
  },
  props: {},
  data() {
    return {
      orderTypeList,
      orderType: '', // 工单类型
      dataOverviewList: [
        {
          num: 0,
          name: '总单数（个）'
        },
        {
          num: 0,
          name: '已完成单数（个）'
        },
        {
          num: 0,
          name: '未完成单数（个）'
        },
        {
          num: 0,
          name: '已终止单数（个）'
        }
      ],
      optiongs: [
        // { value: 0, name: '维修单' },
        // { value: 0, name: '巡检单' },
        // { value: 0, name: '工程单' },
        // { value: 0, name: '事项单' },
      ],
      chartData: {
        legendData: [],
        seriesData: []
      },

      chooseType: 3,
      xAxisDataList: [],
      dataListDialogVisible: false, // 数据弹窗
      queryParams: {}, // 查询参数
      ranList: [], //  工单网点排行
      completeStatisticsList: [], //  工单完成统计
      loading: false
    }
  },
  computed: {},
  watch: {
    queryParams: {
      deep: true,
      handler(newVal, oldVal) {
        if (!newVal.customerId) return
        this.getEngineeringTaskTypePage(newVal)
        this.customerRankingListAPI(newVal)
        this.orderFinishStatisticsAPI(newVal)
      }
    }
  },
  created() {
    // this.getEngineeringTaskTypePage()
  },
  methods: {
    async selectCustomer(e) {
      console.log('selectCustomer')

      this.$set(this.queryParams, 'customerId', e.orgId)
    },
    search(chooseParams) {
      // chooseType: 1 本周 2 本月 3 本季度 4 本年
      const { planTime, includeChildAll, chooseType, xAxisDataList, queryTimeType } = chooseParams
      // this.xAxisDataList = xAxisDataList

      const dataParams = {
        beginTime: planTime[0],
        endTime: planTime[1],
        includeChildAll,
        queryTimeType
      }
      this.queryParams = {
        ...this.queryParams,
        ...dataParams,
        customerQueryFlag: true,
        queryFrameworkType: 2,
        terminationFlag: false
      }

      this.$nextTick(() => {
        this.$refs.orderTrend.renderChart()
      })
    },
    // 工单切换
    selectChange(orderType) {
      // this.$set(this.queryParams, 'orderType', orderType)
      this.customerRankingListAPI(this.queryParams, orderType)
    },

    // 趋势图改变
    changeTrend(orderType) {
      this.getEngineeringTaskTypePage(this.queryParams, orderType)
    },
    changeCollapse() {
      console.log('changeCollapse')
      this.$nextTick(() => {
        setTimeout(() => {
          this.$refs.orderTrend.chart.resize()
        }, 200)
      })
    },
    // 关闭弹窗
    closedDialog(dataListDialogVisible) {
      this.dataListDialogVisible = dataListDialogVisible
    },
    // 客户工单趋势统计
    async getEngineeringTaskTypePage(queryParams, orderType = this.$refs.orderTrend.orderType) {
      try {
        this.loading = true
        queryParams = { ...queryParams, orderType }
        const { result } = await dataCockpit.orderCustomerTrendAPI(queryParams)
        this.getOrderProviderTrend(result)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    //  客户排行榜API
    async customerRankingListAPI(queryParams, orderType = this.$refs.RankingBranches.orderType) {
      try {
        this.loading = true
        queryParams = { ...queryParams, orderType, pageNo: 1, pageSize: 6, calcTotalFlag: false }
        const { result } = await dataCockpit.customerRankingListAPI(queryParams)
        this.getRankingList(result)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 工单完工统计API
    async orderFinishStatisticsAPI(queryParams) {
      try {
        this.loading = true
        const { result } = await dataCockpit.orderFinishStatisticsAPI(queryParams)
        this.getCompleteStatisticsList(JSON.parse(JSON.stringify(result)))
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 工单完成统计
    getCompleteStatisticsList(result) {
      // 对result遍历获得一个对象  closeOrderNum，finishOrderNum，notFinishOrderNum，orderNum 的值是遍历每项的值相加
      const obj = result.reduce(
        (acc, cur) => {
          acc.closeOrderNum += cur.closeOrderNum
          acc.finishOrderNum += cur.finishOrderNum
          acc.notFinishOrderNum += cur.notFinishOrderNum
          acc.orderNum += cur.orderNum
          return acc
        },
        { closeOrderNum: 0, finishOrderNum: 0, notFinishOrderNum: 0, orderNum: 0 }
      )
      // 把obj 添加到 result第一项
      obj.orderType = ''
      result.unshift(obj)
      result.forEach((item, index) => {
        item.name = this.orderTypeList[index].label
      })
      this.completeStatisticsList = result
      // 饼图数据
      const optiongs = result.map((item) => {
        return {
          name: item.name,
          value: item.orderNum
        }
      })
      optiongs.splice(0, 1)
      this.optiongs = optiongs
      // 处理数据概览 数据
      this.getDataOverviewList(obj)
    },
    // 数据概览list
    getDataOverviewList(obj) {
      const { closeOrderNum, finishOrderNum, notFinishOrderNum, orderNum } = obj
      this.$set(this.dataOverviewList[0], 'num', orderNum)
      this.$set(this.dataOverviewList[1], 'num', finishOrderNum)
      this.$set(this.dataOverviewList[2], 'num', notFinishOrderNum)
      this.$set(this.dataOverviewList[3], 'num', closeOrderNum)
    },
    // 查看更多弹窗
    openDialog() {
      this.dataListDialogVisible = true
    },
    /***** 折线图数据 ******/
    async getOrderProviderTrend(result) {
      const workDailyOrderList = [] //右侧折线图
      const dateList = [] //右侧折线图日期
      result.forEach((item, index) => {
        const _arr = { name: item.name, data: [] }
        item.trendStat.forEach((trendItem, trendIndex) => {
          index == 0 && dateList.push(trendItem.name)
          _arr.data.push(trendItem.orderNum)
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
    /*******排行榜 ********/
    getRankingList(result) {
      if (result && Array.isArray(result)) {
        this.ranList = result.map((item) => ({
          name: item.customerName,
          value: item.orderNum
        }))
      } else {
        this.ranList = []
      }
    },
    // 重置reset
    reset() {
      this.$set(this.queryParams, 'customerId', '')
      // this.$refs.customerTree.treeData = [...this.$refs.customerTree.treeData]
      this.$refs.RankingBranches.orderType = ''
      this.$refs.orderTrend.orderType = ''
      this.$refs.customerTree.getOrgAllChildrenTree()
    }
  }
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
