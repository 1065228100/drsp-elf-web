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
      <title-line title="设备维修统计概览" />
      <!-- 标题 -->
      <!-- 时间选择 -->
      <time-picker @reset="reset" @search="search" :isSHowSwitch="true" />
      <!-- 时间选择 -->
      <!-- 数据概览 -->
      <data-overview :dataOverviewList="dataOverviewList" />
      <!-- 数据概览 -->
      <div style="display: flex; margin-bottom: 20px">
        <repair-ranking @openDialog="openDialog(1)" ref="repairRanking" :data="deviceChartData"></repair-ranking>
        <ranking-branches
          :options="ranList"
          @openDialog="openDialog(3)"
          title="网点维修排行"
          :isShowSelect="false"
        ></ranking-branches>
      </div>
      <!-- 故障类型 -->
      <div>
        <repair-ranking
          barWidth="8"
          @openDialog="openDialog(2)"
          ref="repairRanking1"
          :colorList="['#317DFF', '#FF754D', '#FFC456', '#038A72', '#08D79A', '#693CFF']"
          title="设备故障类型维修排行"
          label="设备故障类型名称"
          :data="faultTypeChartData"
        ></repair-ranking>
      </div>
      <!-- 故障类型 -->
    </div>
    <!-- 右侧 -->
    <ranking-dialog
      :parentParams="queryParams"
      ref="rankingDialog"
      @closedDialog="closedDialog"
      :dialogVisible="rankingDialogVisible"
    />
  </div>
</template>

<script>
import { orderTypeList } from '@/utils/enum'
import CustomerTree from '@/components/orgTree/customerTree.vue' // 网点
import TitleLine from './components/titleLine.vue'
import TimePicker from './components/TimePicker.vue'
import DataOverview from './components/DataOverview.vue'
import OrderStatistics from './components/OrderStatistics'
import Ranking from './components/Ranking.vue'
import CompleteStatistics from './components/CompleteStatistics.vue'
import OrderTrend from './components/OrderTrend.vue'
import ProviderOrder from './components/ProviderOrder.vue'
import RankingBranches from './components/RankingBranches.vue'
import RepairRanking from './components/RepairRanking.vue'
import RankingDialog from './components/RankingDialog.vue'
import dataCockpit from '@/apis/dataCockpit'
import OrgTree from './components/OrgTree'
export default {
  name: 'maintenance',
  components: {
    CustomerTree,
    TitleLine,
    TimePicker,
    DataOverview,
    OrderStatistics,
    Ranking,
    CompleteStatistics,
    OrderTrend,
    ProviderOrder,
    RankingBranches,
    RepairRanking,
    RankingDialog,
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
          name: '维修总次数',
          popover: '本页所有数据均不含异常维修单！'
        },
        {
          num: 0,
          name: '维修设备类型（种）'
        },
        {
          num: 0,
          name: '维修设备故障类型（种）'
        }
      ],

      chartData: {
        categories: ['视频硬盘录像机', '报警主机', '物联网网关', '物联网传感器', '手持机', '音频摄像头'],
        values: [500, 458, 300, 200, 150, 100]
      },

      chooseType: 3,
      rankingDialogVisible: false, // 数据弹窗
      queryParams: {
        queryFrameworkType: 2
      }, // 查询参数
      loading: false,
      ranList: [], // 排行榜
      deviceChartData: {}, // 设备维修数据统计列表
      faultTypeChartData: {} // 故障类型维修数据统计列表
    }
  },
  computed: {},
  watch: {
    queryParams: {
      deep: true,
      handler(newVal, oldVal) {
        if (!newVal.customerId) return
        this.getEquipmentRepairOverviewAPI(newVal)
        this.getEquipmentRepairListAPI(newVal)
      }
    }
  },
  created() {},
  methods: {
    async selectCustomer(e) {
      this.$set(this.queryParams, 'customerId', e.orgId)
    },
    search(chooseParams) {
      // chooseType: 1 本周 2 本月 3 本季度 4 本年
      const { planTime, includeChildAll, chooseType, xAxisDataList, queryTimeType } = chooseParams
      const dataParams = {
        startTime: planTime[0],
        endTime: planTime[1],
        includeChildAll,
        queryTimeType
      }
      this.queryParams = { ...this.queryParams, ...dataParams, customerQueryFlag: true, queryFrameworkType: 2 }
    },
    // 工单切换
    selectChange() {
      console.log(this.orderType)
    },

    // 查看更多弹窗
    openDialog(viewType) {
      this.$refs.rankingDialog.viewType = viewType
      this.rankingDialogVisible = true
    },

    // 趋势图改变
    changeTrend(orderType) {
      console.log(orderType)
    },
    changeCollapse() {
      console.log('changeCollapse')
      this.$nextTick(() => {
        setTimeout(() => {
          this.$refs.repairRanking.chart.resize()
          this.$refs.repairRanking1.chart.resize()
        }, 200)
      })
    },
    closedDialog() {
      this.rankingDialogVisible = false
    },
    // 设备维修数据总览统计 equipmentRepairOverviewAPI
    async getEquipmentRepairOverviewAPI(queryParams) {
      try {
        this.loading = true
        const { totalNum, equipmentTypeNum, faultTypeNum } = await dataCockpit.equipmentRepairOverviewAPI(queryParams)
        this.$set(this.dataOverviewList[0], 'num', totalNum)
        this.$set(this.dataOverviewList[1], 'num', equipmentTypeNum)
        this.$set(this.dataOverviewList[2], 'num', faultTypeNum)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 设备维修数据统计列表 equipmentRepairListAPI
    async getEquipmentRepairListAPI(queryParams) {
      try {
        this.loading = true
        queryParams = { ...queryParams, pageNo: 1, pageSize: 6 }
        const { result } = await dataCockpit.equipmentRepairListAPI(queryParams)
        // const result1 = result.reduce((acc, item) => {
        //   // 查找是否已有相同的条目
        //   let existing = acc.find((i) => i.deviceName === item.deviceName && i.faultTypeName === item.faultTypeName)

        //   if (existing) {
        //     // 如果有相同条目，则累加 repairNum
        //     existing.repairNum += item.repairNum
        //   } else {
        //     // 如果没有相同条目，则添加新的条目
        //     acc.push(item)
        //   }

        //   return acc
        // }, [])

        // console.log(result)

        this.getRankingList(queryParams, '3') // 网点维修
        this.getDeviceChartData(queryParams, '1') // 设备维修数据统计列表
        this.getFaultTypeChartData(queryParams, '2') // 故障类型
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
      }
    },

    // 获取排行榜list
    async getRankingList(queryParams, viewType) {
      // 异常处理：确保传入的result是一个数组
      // if (!Array.isArray(result)) {
      //   console.warn('getRankingList: 参数不是数组', result)
      //   result = [] // 防御性编程，确保即便传入的不是数组，函数也能以空数组继续
      // }
      queryParams = { ...queryParams, viewType }
      const { result } = await dataCockpit.equipmentRepairListAPI(queryParams)
      // 使用更高效的数组构建方式，同时进行基本的数据验证
      this.ranList = Array.from(result, (item) => ({
        name: item.customerName || '', // 如果缺少name属性，显示为'未知'
        value: item.repairNum || 0 // 如果缺少value属性，值为0
      }))
    },
    // 设备类型维修排行
    async getDeviceChartData(queryParams, viewType) {
      // if (!Array.isArray(result)) {
      //   console.error('getDeviceChartData: result must be an array')
      //   return
      // }
      queryParams = { ...queryParams, viewType }
      const { result } = await dataCockpit.equipmentRepairListAPI(queryParams)
      const categories = Array.from(result, (item) =>
        item.deviceName && typeof item.deviceName === 'string' ? item.deviceName : ''
      )
      const values = Array.from(result, (item) => (typeof item.repairNum === 'number' ? item.repairNum : 0))
      this.deviceChartData = { categories, values }
      console.log('deviceChartData', this.deviceChartData)
    },
    // 设备故障类型维修排行
    async getFaultTypeChartData(queryParams, viewType) {
      queryParams = { ...queryParams, viewType }
      const { result } = await dataCockpit.equipmentRepairListAPI(queryParams)

      const categories = []
      const values = []
      result.forEach((item) => {
        categories.push(item.deviceName + '-' + item.faultTypeName)
        values.push(item.repairNum)
      })
      this.$set(this.faultTypeChartData, 'categories', categories)
      this.$set(this.faultTypeChartData, 'values', values)
      console.log('faultTypeChartData', this.faultTypeChartData)
    },

    // 重置reset
    reset() {
      this.$set(this.queryParams, 'customerId', '')
      // this.$refs.customerTree.treeData = [...this.$refs.customerTree.treeData]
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
