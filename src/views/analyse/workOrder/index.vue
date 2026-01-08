<template>
  <div class="app-container static-page monitor-template-page contentSetting" style="overflow: hidden">
    <div class="filter-line-title">
      <OrderTitleLine
        title="工单统计概览"
        @changePickerDate="changePickerDate"
        @queryTimeTypeChange="queryTimeTypeChange"
        @onSearch="onSearch"
        :hasGoBack="false"
        :hasBorder="false"
        from="workorder"
        backPath="/analyse/workorder"
      />
    </div>
    <!-- 工单统计 -->
    <workOrderStatistics
      class="order--box"
      v-loading="fullscreenLoading"
      ref="workOrderStatistics"
      :pieData="pieData"
      :tableList="engineerTableList"
      :timeObj="timeObj"
    />

    <!-- 服务站工单总量 + 日创建工单趋势-->
    <WorkTotalOrder
      class="order--box"
      v-loading="totalOrderLoading"
      :topBarDatList="topBarDatList"
      :dailyTrendList="dailyTrendList"
      @change="totalOrderChange"
      @changeLeft="totalOrderChangeLeft"
      :pIds="proProviderIds"
      :timeObj="timeObj"
    />

    <!-- 服务站人员工单总量占比及日工单趋势分析 -->
    <workPeopleTotalOrder
      class="order--box"
      v-loading="peopleLoading"
      :histogramList="histogramList"
      :workDailyOrderList="workDailyOrderList"
      @change="peopleTotalOrderChange"
      @changeLeft="peopleTotalOrderChangeLeft"
      :pIds="proProviderIds"
      :timeObj="timeObj"
    />

    <!-- 网点创建工单总量+日创建工单趋势 -->
    <WorkTotalOrder
      class="order--box"
      v-loading="totalOrderLoading"
      from="Outlets"
      :topBarDatList="qutletsBarDatList"
      :dailyTrendList="qutletsDailyTrendList"
      @change="qutletsChange"
      @changeLeft="qutletsChangeleft"
      :pIds="customerProviderIds"
      @providertypeChange="providertypeChange"
      :timeObj="timeObj"
    />
  </div>
</template>
<script>
import OrderTitleLine from '../components/orderTitleLine.vue'
import WorkTotalOrder from '@/views/analyse/chartsComponents/workTotalOrder.vue'
import workOrderStatistics from '@/views/analyse/chartsComponents/workOrderStatistics.vue'
import workPeopleTotalOrder from '@/views/analyse/chartsComponents/workPeopleTotalOrder.vue'
import ApiAnalyes from '@/apis/analyes'
import { orderTypeList, customColors, keyToLabel } from './formdes'

export default {
  name: 'workOrder',
  components: { workOrderStatistics, WorkTotalOrder, workPeopleTotalOrder, OrderTitleLine },
  data() {
    return {
      cycleActive: 'week',
      pickerDate: [],
      params: {
        beginTime: '',
        endTime: '',
        queryTimeType: 6
      },
      pieData: {},
      engineerTableList: [],
      topBarDatList: [], //服务站工单总量
      dailyTrendList: {
        //服务站工单趋势列表
        date: [],
        trend: []
      },
      histogramList: [],
      workDailyOrderList: {
        //服务站工单趋势列表
        date: [],
        trend: []
      },
      qutletsBarDatList: [], //网点工单服务站工单量
      qutletsDailyTrendList: {
        date: [],
        trend: []
      },
      fullscreenLoading: false,
      totalOrderLoading: false,
      peopleLoading: false,
      totalOrderParams: {
        providerIds: []
      }, //服务站工单统计参数
      peopleTotalOrderParams: {}, //服务站人员工单统计参数
      qutletsParams: {}, //网点工单统计参数
      customerLoad: 0, ///是否为初次加载
      providerLoad: 0, ///是否为初次加载
      proProviderIds: '',
      customerProviderIds: ''
    }
  },
  mounted() {
    this.getOrderList()
  },
  computed: {
    timeObj() {
      return {
        beginTime: this.params.beginTime,
        endTime: this.params.endTime,
        queryTimeType: this.params.queryTimeType
      }
    }
  },
  methods: {
    changePickerDate(e) {
      this.params.beginTime = e[0]
      this.params.endTime = e[1]
    },
    queryTimeTypeChange(e) {
      this.params.queryTimeType = e
    },
    ///工单点击查询搜索事件
    async onSearch() {
      this.customerLoad = 0
      this.providerLoad = 0
      this.totalOrderParams = this.params
      this.peopleTotalOrderParams = this.params
      this.qutletsParams = this.params
      this.proProviderIds = ''
      this.customerProviderIds = ''
      this.params.customerSource = 'provider'
      this.getOrderList()
      // 获取柱状图+折线图
      this.totalOrderChange()
      this.totalOrderChangeLeft()
      // 获取柱状图+折线图
      this.peopleTotalOrderChange()
      // 获取柱状图+折线图
      this.qutletsChange()
      const _a = [this.params.beginTime, this.params.endTime, this.params.queryTimeType]
      sessionStorage.setItem('workorderTimeObj', JSON.stringify(_a))
    },
    /**************************** 1. 获取工单占比统计信息 ****************************/
    ///工单点击查询搜索事件
    async getOrderList() {
      this.fullscreenLoading = true
      await this.getOrderFinish()
      await this.getOrderEngineer()
      this.fullscreenLoading = false
    },
    ///1-2. 获取工单占比统计和工单完成统计
    async getOrderFinish() {
      const res = await ApiAnalyes.getOrderFinish(this.params)
      const notFinishList = res.result.map((i) => i.notFinishOrderNum)
      const finishOrderNumList = res.result.map((i) => i.finishOrderNum)
      const orderNumList = res.result.map((i) => i.orderNum)
      const closeOrderNumList = res.result.map((i) => i.closeOrderNum)
      const notFinishTotalNum = notFinishList.reduce((x, y) => x + y, 0)
      const finishOrderTotalNum = finishOrderNumList.reduce((x, y) => x + y, 0)
      const orderNumTotalNum = orderNumList.reduce((x, y) => x + y, 0)
      const closeOrderTotalNum = closeOrderNumList.reduce((x, y) => x + y, 0)
      res.result.forEach((item, index) => {
        item.customColor = customColors[index]
        item.orderTypeName = keyToLabel(item.orderType, orderTypeList)
        item.ratio = orderNumTotalNum == 0 ? 0 : item.orderNum / orderNumTotalNum
      })
      res.finishOrderTotalNum = finishOrderTotalNum
      res.notFinishTotalNum = notFinishTotalNum
      res.orderNumTotalNum = orderNumTotalNum
      res.closeOrderTotalNum = closeOrderTotalNum
      this.pieData = res
      this.$nextTick(() => {
        this.$refs.workOrderStatistics.chartPie()
      })
    },
    ///1-3.获取工程师接单量统计
    async getOrderEngineer() {
      const res = await ApiAnalyes.getOrderEngineer(this.params)
      res.total > 5 && res.result.splice(5, res.total - 5)
      this.engineerTableList = res.result
    },

    /**************************** 2. 服务站工单总量+日创建工单趋势 ****************************/
    ///2-1. 柱状图参数改变
    totalOrderChangeLeft(val) {
      if (val) this.totalOrderParams = { ...this.totalOrderParams, ...val }
      this.getOrderProviderTrendLeft(this.totalOrderParams)
    },
    ///2-2. 折线图参数改变
    totalOrderChange(val) {
      if (val) this.totalOrderParams = { ...this.totalOrderParams, ...val }
      this.getOrderProviderTrend(this.totalOrderParams)
    },
    ///2-3. 获取柱状图数据
    async getOrderProviderTrendLeft(val) {
      this.totalOrderLoading = true
      const params = { ...this.params, ...val }
      params.providerIds && delete params.providerIds
      const res = await ApiAnalyes.getOrderProviderTrend({ ...params, source: null })
      const topBarDatList = [] //左侧柱状图
      res.result.forEach((item, index) => {
        topBarDatList.push({ name: item.name, num: item.orderNum, id: item.id })
      })
      this.topBarDatList = topBarDatList
      this.totalOrderLoading = false
    },
    ///2-4. 获取折线图数据
    async getOrderProviderTrend(val) {
      this.totalOrderLoading = true
      const res = await ApiAnalyes.getOrderProviderTrend({ ...this.params, ...val, source: null })
      const datList = [] //左侧柱状图
      const dailyTrendList = [] //右侧折线图
      const dateList = [] //右侧折线图日期
      res.result.forEach((item, index) => {
        datList.push({ name: item.name, num: item.orderNum, id: item.id })
        const _arr = { name: item.name, type: 'line', smooth: true, data: [] }
        item.trendStat.forEach((trendItem, trendIndex) => {
          index == 0 && dateList.push(trendItem.name)
          const num = val.pageTendency == 'person' ? trendItem.orderAvgNum : trendItem.orderNum
          _arr.data.push(num)
        })
        if (this.providerLoad == 0) {
          index == 0 && dailyTrendList.push(_arr)
        } else {
          dailyTrendList.push(_arr)
        }
      })
      if (this.providerLoad == 0) {
        this.providerLoad++
        this.proProviderIds = datList[0].id
      }
      this.dailyTrendList = { date: dateList, trend: dailyTrendList }
      this.totalOrderLoading = false
    },

    /**************************** 3. 服务站人员工单总量占比及日工单趋势分析 ****************************/
    ///3-1.  饼图参数改变
    peopleTotalOrderChangeLeft(val) {
      if (val) this.peopleTotalOrderParams = val
      this.getOrderProviderUserTrendLeft(this.peopleTotalOrderParams)
    },
    ///3-2. - 折线参数改变
    peopleTotalOrderChange(val) {
      if (val) this.peopleTotalOrderParams = val
      this.getOrderProviderUserTrend(this.peopleTotalOrderParams)
    },
    ///3-3.- 获取饼图数据
    async getOrderProviderUserTrendLeft(val) {
      this.peopleLoading = true
      const res = await ApiAnalyes.getOrderProviderUserTrend({ ...this.params, ...val, source: null })
      const histogramList = [] //左侧柱状图
      res.result.forEach((item, index) => {
        histogramList.push({ name: item.name, value: item.orderNum })
      })
      this.histogramList = histogramList
      this.peopleLoading = false
    },
    ///3-4.- 获取折线图数据
    async getOrderProviderUserTrend(val) {
      this.peopleLoading = true
      const res = await ApiAnalyes.getOrderProviderUserTrend({ ...this.params, ...val, source: null })
      const workDailyOrderList = [] //右侧折线图
      const dateList = [] //右侧折线图日期
      res.result.forEach((item, index) => {
        const _arr = { name: item.name, type: 'line', smooth: true, data: [] }
        item.trendStat.forEach((trendItem, trendIndex) => {
          index == 0 && dateList.push(trendItem.name)
          _arr.data.push(trendItem.orderNum)
        })
        workDailyOrderList.push(_arr)
      })
      this.workDailyOrderList = { date: dateList, trend: workDailyOrderList }
      this.peopleLoading = false
    },

    /**************************** 4. 网点工单 ****************************/
    ///4-1. 网点创建工单总量
    qutletsChangeleft(val) {
      if (val) this.qutletsParams = val
      this.getOrderCustomerTrendLeft(this.qutletsParams)
    },
    ///4-2. 日创建工单趋势
    qutletsChange(val) {
      if (val) this.qutletsParams = val
      this.getOrderCustomerTrend(this.qutletsParams)
    },
    ///4-3. 客户id改变
    providertypeChange(val) {
      if (val) this.qutletsParams = val
      this.customerLoad = 0
      this.getOrderCustomerTrend(this.qutletsParams)
    },
    ///4-4. 获取柱状图
    async getOrderCustomerTrendLeft(val) {
      this.totalOrderLoading = true
      const params = { ...this.params, ...val }
      params.customerIds && delete params.customerIds
      params.providerIds && delete params.providerIds
      const res = await ApiAnalyes.getOrderCustomerTrend({ ...params, source: null })
      const qutletsBarDatList = [] //左侧柱状图
      res.result.forEach((item, index) => {
        qutletsBarDatList.push({ name: item.name, num: item.orderNum, id: item.id })
      })
      this.qutletsBarDatList = qutletsBarDatList
      this.totalOrderLoading = false
    },
    ///4-5. 获取日工单趋势- 柱状图+折线图
    async getOrderCustomerTrend(val) {
      this.totalOrderLoading = true
      const params = { ...this.params, ...val, customerIds: val.providerIds || [] }
      delete params.providerIds
      const res = await ApiAnalyes.getOrderCustomerTrend({ ...params, source: null })
      const datList = []
      const qutletsDailyTrendList = [] //右侧折线图
      const dateList = [] //右侧折线图日期
      res.result.forEach((item, index) => {
        datList.push({ name: item.name, num: item.orderNum, id: item.id })
        const _arr = { name: item.name, type: 'line', smooth: true, data: [] }
        item.trendStat.forEach((trendItem, trendIndex) => {
          index == 0 && dateList.push(trendItem.name)
          _arr.data.push(trendItem.orderNum)
        })
        if (this.customerLoad == 0) {
          index == 0 && qutletsDailyTrendList.push(_arr)
        } else {
          qutletsDailyTrendList.push(_arr)
        }
      })
      if (this.customerLoad == 0) {
        this.customerLoad++
        this.customerProviderIds = datList[0].id
      }
      this.qutletsDailyTrendList = { date: dateList, trend: qutletsDailyTrendList }
      this.totalOrderLoading = false
    }
  }
}
</script>
<style lang="scss" scoped>
.static-page {
  color: #1d2129;
  // min-height: 100%;
  padding: 0;
  font-family: PingFangSC-Medium, PingFang SC;
  min-width: 1075px;
  overflow-x: scroll;
}

// 统计概览
.filter-line-title {
  border-radius: 2px;
  margin-bottom: 20px;
  background-color: #fff;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  height: 70px;
}

.order--box {
  overflow-y: hidden;
  margin-bottom: 20px !important;
}
</style>
