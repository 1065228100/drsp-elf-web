<template>
  <div class="order-page-container">
    <BackToLastPage ref="backToLastPage" title="排查工单详情" :lastPageUrl="backUrl" />
    <div class="order-detail-page" v-loading="pageLoading">
      <div class="order-detail-content-bg">
        <div style="height: 20px"></div>
        <!-- 单号信息 -->
        <HeadInfo
          type="inspection"
          class="orderDetailContainer"
          :orderDetail="orderDetail"
          :acceptSkipFlag="true"
          :orderNo="orderNo"
          @queryOrderDetail="getOrderDetail"
        />
        <!-- 订单信息 -->
        <OrderInfo ref="orderInfo" :orderDetail="orderDetail" />
        <DeviceList :dataList="deviceInfos"></DeviceList>
        <!-- 器材清单 -->
        <!-- <EquipeList :isShowSettled="true" v-if="showEquipeList" :allEquipeList="allEquipeList" /> -->
        <!-- 绩效信息 -->
        <!-- <PerformanceInfo v-if="showPerformance" :performance="orderDetail.performance" /> -->
        <!-- 验收信息 -->
        <EvaluateInfo v-if="showEvaluateInfo" :orderDetail="orderDetail" />
      </div>
    </div>
  </div>
</template>
<script>
import ApiInspection from '@/apis/inspection'
import HeadInfo from '@/views/order/publicComponents/headInfo.vue'
import BackToLastPage from '@/components/backToLastPage/index'
import { OrderStatus } from '@/config/enums'
import OrderInfo from '@/views/Diagnosis/components/orderInfo.vue'
// import EquipeList from '@/views/order/publicComponents/equipeList.vue'
import EvaluateInfo from '@/views/order/publicComponents/evaluateInfo.vue'
// import PerformanceInfo from '@/views/order/publicComponents/performanceInfo.vue'
import DeviceList from '@/views/Diagnosis/components/deviceList.vue'
import Utils from '@/utils'
export default {
  name: 'repairOrderDetail',
  components: {
    BackToLastPage,
    HeadInfo,
    OrderInfo,
    // EquipeList,
    EvaluateInfo,
    DeviceList
    // PerformanceInfo
  },
  data() {
    return {
      pageLoading: false,
      orderDetail: {},
      deviceInfos: []
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    orderStatusConfig() {
      if (!this.orderDetail.status) {
        return
      }
      return OrderStatus[this.orderDetail.status]
    },
    // 是否展示验收信息
    showEvaluateInfo() {
      const { customerOrderStatus, commentInfo } = this.orderDetail
      const closeHasInfo = customerOrderStatus == 'CLOSE' && commentInfo
      if (closeHasInfo) {
        return true
      }
      return ['FINISH'].includes(customerOrderStatus)
    },
    // 是否展示器材列表(判断状态+模块配置+信息化器材列表长度/库存库存器材列表长度)
    showEquipeList() {
      const { moduleConfig } = this.orderDetail
      if (moduleConfig) {
        const hasEquipment = moduleConfig.includes('EQUIPMENT') || moduleConfig.includes('INFORMATIZATION')
        const hasEquipments = this.allEquipeList && this.allEquipeList.length > 0
        return hasEquipment && hasEquipments
      }
      return false
    },
    // 全部器材清单
    allEquipeList() {
      const auxiliaryEquipments = this.orderDetail.auxiliaryEquipments || []
      const equipmentContents = this.orderDetail.equipmentContents || []
      equipmentContents.forEach((v) => {
        v.name = v.name || v.equipmentName
        v.unit = v.measureUnit || v.unit || ''
      })
      const otherSettleEquipments = this.orderDetail.otherSettleEquipments || []
      return [...equipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments]
    },
    // 是否展示绩效信息
    showPerformance() {
      const { performance, moduleConfig } = this.orderDetail
      const hasPower = moduleConfig && moduleConfig.includes('PERFORMANCE')
      const hasContents = performance && performance.performanceContents.length > 0
      const hasRecords = performance && performance.performanceRecords.length > 0
      return hasPower && (hasContents || hasRecords)
    },
    backUrl() {
      return this.$route.query.back || '/diagnosisOrder'
    }
  },
  mounted() {
    this.getOrderDetail()
  },
  methods: {
    //获取详情
    async getOrderDetail() {
      try {
        this.pageLoading = true
        const data = await ApiInspection.getInspectOrderChildDetail({ orderNo: this.orderNo })
        this.pageLoading = false
        data.startTimeDesc = Utils.timeFormat(data.startTime, 'YYYY-MM-DD')
        data.endTimeDesc = Utils.timeFormat(data.endTime, 'YYYY-MM-DD')
        data.finishTimeDesc = Utils.timeFormat(data.finishTime, 'YYYY-MM-DD HH:mm')
        this.orderDetail = data
        this.deviceInfos = this.orderDetail.deviceInfos || []
      } catch (err) {
        this.$log.error(err)
        this.pageLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.order-page-container {
  display: flex;
  flex-direction: column;
  .order-detail-page {
    display: flex;
    flex-direction: column;
    width: 100%;
    flex-grow: 1;
    overflow: hidden;
  }
}
.order-detail-content-bg {
  overflow: hidden;
  height: 100%;
  overflow-y: scroll;
}
</style>
