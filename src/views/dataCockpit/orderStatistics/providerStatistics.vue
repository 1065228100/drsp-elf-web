<template>
  <div class="app-container main-page monitor-process-page contentSetting" v-loading="loading">
    <!-- 网点机构 -->
    <!-- <OrgTree
      class="treeBox"
      ref="orgTree"
      @selectOrg="selectOrg"
      @onCollapse="changeCollapse"
      placeholder="请输入机构名称查询"
    /> -->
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
      <title-line title="工单统计概览" />
      <!-- 标题 -->
      <!-- 时间选择 -->
      <time-picker @reset="reset" @search="search" :isSHowSwitch="false" />
      <!-- 时间选择 -->
      <!-- 数据概览 -->
      <data-overview :dataOverviewList="dataOverviewList" />
      <!-- 数据概览 -->
      <div style="display: flex">
        <div class="flex-space-between" style="flex-direction: column">
          <!-- 工单整体统计 -->
          <order-statistics styleString="height: 277px;margin-bottom:20px" :data="optiongs" selecttatus="全部" />

          <!-- 工单整体统计 -->
          <!-- 网点排行榜 -->
          <provider-order @change="selectChange" ref="ProviderOrder" :data="optiongs1" :selecttatus="selecttatus" />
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
  </div>
</template>

<script>
import { orderTypeList } from '@/utils/enum'
import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import TitleLine from '../components/titleLine.vue'
import TimePicker from '../components/TimePicker.vue'
import DataOverview from '../components/DataOverview.vue'
import OrderStatistics from '../components/OrderStatistics'
import Ranking from '../components/Ranking.vue'
import CompleteStatistics from '../components/CompleteStatistics.vue'
import OrderTrend from '../components/OrderTrend.vue'
import ProviderOrder from '../components/ProviderOrder.vue'
import dataCockpit from '@/apis/dataCockpit'
import ListWithTenant from '../components/listWithTenant'
export default {
  name: 'providerStatistics',
  components: {
    OrgTree,
    TitleLine,
    TimePicker,
    DataOverview,
    OrderStatistics,
    Ranking,
    CompleteStatistics,
    OrderTrend,
    ProviderOrder,
    ListWithTenant
  },
  props: {},
  data() {
    return {
      orderTypeList,
      orderType: '', // 工单类型
      dataOverviewList: [
        {
          num: 0,
          name: '服务工单总数（个）',
          popover: '服务总工单数和服务总人日不计算异常单！'
        },
        {
          num: 0,
          name: '服务总人日（人次）',
          popover:
            '服务总人日=每个工单每个工程师按日期签到次数之和，即一个工单、一个工程师、有一日签到算1人日，有两天签到算2人日。'
        }
      ],
      optiongs: [],
      optiongs1: [],
      chartData: {
        legendData: [],
        seriesData: []
      },

      chooseType: 3,
      xAxisDataList: [],
      queryParams: {}, // 查询参数
      completeStatisticsList: [],
      loading: false,
      orderType: ''
    }
  },
  computed: {
    selecttatus() {
      return this.orderTypeList.find((orderTypeItem) => orderTypeItem.key == this.orderType).label || ''
    }
  },
  watch: {
    queryParams: {
      deep: true,
      handler(newVal, oldVal) {
        console.log(newVal)
        if (!Array.isArray(newVal.tenantIds)) {
          return
        }
        this.providerOverviewAPI()
        this.providerOrderRatioAPI()
        this.providerOrderTrendAPI()
      }
    }
  },
  created() {},
  methods: {
    // 机构函数
    async selectOrg(e) {
      console.log('selectOrg')

      this.$set(this.queryParams, 'tenantIds', e.providerTenantId === '' ? [] : [e.providerTenantId])
    },

    search(chooseParams) {
      // chooseType: 1 本周 2 本月 3 本季度 4 本年
      const { planTime, queryTimeType } = chooseParams
      const dataParams = {
        startTime: planTime[0],
        endTime: planTime[1],
        queryTimeType
      }
      this.queryParams = { ...this.queryParams, ...dataParams, terminationFlag: false }

      this.$nextTick(() => {
        this.$refs.orderTrend.renderChart()
      })
    },
    // 工单切换
    selectChange(orderType) {
      this.orderType = orderType
      this.providerOrderRatioAPI()
      // this.$set(this.queryParams, 'orderType', orderType)
    },
    // 查看更多
    openDialog() {
      console.log('查看更多')
    },

    // 趋势图改变
    changeTrend(orderType) {
      // this.$set(this.queryParams, 'orderType', orderType)
      this.providerOrderTrendAPI()
    },
    changeCollapse() {
      console.log('changeCollapse')
      this.$nextTick(() => {
        setTimeout(() => {
          this.$refs.orderTrend.chart.resize()
        }, 200)
      })
    },
    reset() {
      this.$set(this.queryParams, 'tenantIds', '')
      this.orderType = ''
      this.$refs.ProviderOrder.orderType = ''
      this.$refs.orderTrend.orderType = ''
      // this.$refs.orgTree.treeData = [...this.$refs.orgTree.treeData]
      this.$refs.orgTree.getOrgAllChildrenTree()
    },
    // providerOverviewAPI
    // 工单完工统计API
    async providerOverviewAPI() {
      try {
        this.loading = true
        const { totalOrderNum, totalWorkDays, orderTypeStat } = await dataCockpit.providerOverviewAPI(this.queryParams)
        this.$set(this.dataOverviewList[0], 'num', totalOrderNum)
        this.$set(this.dataOverviewList[1], 'num', totalWorkDays)
        this.getCompleteStatisticsList(JSON.parse(JSON.stringify(orderTypeStat)))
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
        item.name = this.orderTypeList.find((orderTypeItem) => orderTypeItem.key == item.orderType).label || ''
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
    },
    // 服务商工单占比 providerOrderRatioAPI
    async providerOrderRatioAPI() {
      try {
        this.loading = true
        // 调用 API 获取数据
        const orderType = this.$refs.ProviderOrder.orderType
        const data = await dataCockpit.providerOrderRatioAPI({ ...this.queryParams, orderType })

        // 在数据最前面添加一个空项

        // 将数据转换为新的格式，并跳过第一个元素
        const optiongs = data.map((item, index) => {
          return {
            name: item.providerName || '',
            value: item.orderNum
          }
        })
        this.optiongs1 = optiongs
        console.log(this.optiongs1)
      } catch (error) {
        console.error('Error fetching data:', error)
        throw error // 可以根据实际情况决定是否需要抛出错误
      } finally {
        this.loading = false
      }
    },
    // 工单趋势统计 providerOrderTrendAPI
    async providerOrderTrendAPI() {
      try {
        this.loading = true
        const orderType = this.$refs.orderTrend.orderType
        const data = await dataCockpit.providerOrderTrendAPI({ ...this.queryParams, orderType })
        console.log(data)
        this.getOrderProviderTrend(data)
      } catch (error) {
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
