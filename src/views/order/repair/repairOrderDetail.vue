<template>
  <div>
    <backToLastPage ref="backToLastPage" title="维修单详情" lastPageUrl="/repairOrder" />
    <div class="app-container oder-detail-page contentSetting" v-loading="pageLoading">
      <!-- 单号信息 -->
      <HeadInfo
        type="repair"
        class="orderDetailContainer"
        :orderDetail="orderDetail"
        :orderNo="orderNo"
        @queryOrderDetail="queryOrderDetail"
      />
      <!-- 订单信息 -->
      <el-row class="repairContainer">
        <div class="repairContainer-titleBox fbc">
          <p class="repairContainer-title">工单信息</p>
          <el-button class="followFlow" type="text" @click="followFlow()">跟踪流程</el-button>
        </div>
        <el-col :span="showMaintainInfo ? 12 : 24" class="info--container">
          <RepairInfo :orderDetail="orderDetail" />
        </el-col>
        <div v-if="showMaintainInfo" class="divideLine"></div>
        <el-col :span="12" class="info--container maintainInfo--container" v-if="showMaintainInfo">
          <MaintainInfo :orderDetail="orderDetail" />
        </el-col>
      </el-row>
      <!-- 设备信息 -->
      <DeviceInfo :deviceInfos="deviceInfos" v-if="deviceInfos"></DeviceInfo>
      <!-- 器材清单 -->
      <EquipeList
        :isShowSettled="true"
        v-if="showEquipeList"
        @refresh="queryOrderDetail"
        :allEquipeList="allEquipeList"
      />
      <!-- 绩效信息 -->
      <PerformanceInfo v-if="showPerformance" :performance="orderDetail.performance" />
      <!-- 交通补贴 -->
      <TrafficSubsidyInfo :orderDetail="orderDetail" />
      <!-- 验收信息 -->
      <EvaluateInfo v-if="showEvaluateInfo" :orderDetail="orderDetail" />
      <!-- 跟踪流程 -->
      <FlowInfo ref="flowInfo" :orderNo="orderNo" />
    </div>
  </div>
</template>

<script>
import ApiRepair from '@/apis/repair'
import ApiProvider from '@/apis/provider'
import backToLastPage from '@/components/backToLastPage/index'
import HeadInfo from '@/views/order/publicComponents/headInfo.vue'
import RepairInfo from '@/views/maintenanceServices/operationRepairOrderDetail/components/repairInfo'
import MaintainInfo from '@/views/maintenanceServices/operationRepairOrderDetail/components/maintainInfo'
import EquipeList from '@/views/order/publicComponents/equipeList.vue'
import FlowInfo from '@/views/maintenanceServices/operationRepairOrderDetail/components/components/flowInfo'
import EvaluateInfo from '@/views/maintenanceServices/operationRepairOrderDetail/components/evaluateInfo'
import PerformanceInfo from '@/views/order/publicComponents/performanceInfo.vue'
import TrafficSubsidyInfo from '@/views/order/publicComponents/trafficSubsidyInfo.vue'
import DeviceInfo from '@/views/order/publicComponents/deviceInfo/index.vue'
export default {
  name: 'repairOrderDetail',
  components: {
    backToLastPage,
    HeadInfo,
    RepairInfo,
    MaintainInfo,
    EquipeList,
    FlowInfo,
    EvaluateInfo,
    PerformanceInfo,
    TrafficSubsidyInfo,
    DeviceInfo
  },
  data() {
    return {
      pageLoading: false,
      orderDetail: {},
      applicationList: [] //模块配置信息
    }
  },
  computed: {
    // 订单号
    orderNo() {
      return this.$route.query.orderNo
    },
    // 是否展示维修信息
    showMaintainInfo() {
      const { customerOrderStatus, finishInfo } = this.orderDetail
      const closeHasInfo = customerOrderStatus == 'CLOSE' && finishInfo
      if (closeHasInfo) {
        return true
      }
      return ['IN_HANDLE', 'READY_COMMENT', 'FINISH'].includes(customerOrderStatus)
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
      // const hasStatus = ['FINISH', 'READY_COMMENT'].includes(customerOrderStatus)
      const hasContents = performance && performance.performanceContents.length > 0
      const hasRecords = performance && performance.performanceRecords.length > 0
      return hasPower && (hasContents || hasRecords)
    },
    // 是否展示交通补贴
    showTrafficSubsidy() {
      const { trafficSubsidy, moduleConfig } = this.orderDetail
      const hasPower = moduleConfig && moduleConfig.includes('TRAFFIC_SUBSIDY')
      const hasContents = trafficSubsidy && trafficSubsidy.subsidyRecords && trafficSubsidy.subsidyRecords.length > 0
      return hasPower && hasContents
    },
    deviceInfos() {
      return this.orderDetail.deviceInfos || []
    }
  },
  mounted() {
    localStorage.setItem('repairOrderDetailNo', this.orderNo)
    this.queryOrderDetail()
  },
  methods: {
    //获取订单详情
    async queryOrderDetail() {
      try {
        this.pageLoading = true
        const result = await ApiRepair.orderDetail({ orderNo: this.orderNo })
        this.pageLoading = false
        this.orderDetail = result
        // this.getProviderConfigModuleList()
      } catch (err) {
        this.$log.error(err)
        this.pageLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //获取当前服务商模块配置信息（订单信息内有，暂时不需要额外获取）
    async getProviderConfigModuleList() {
      let res = await ApiProvider.providerConfigModuleList({ providerId: this.orderDetail.providerId })
      this.applicationList = res.result
    },
    followFlow() {
      this.$refs.flowInfo.initData()
    }
  }
}
</script>

<style scoped lang="scss">
.oder-detail-page {
  padding: 0 20px 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;

  .orderDetailContainer {
    margin-top: 18px;
  }

  .repairContainer {
    margin-top: 18px;
    background: #ffffff;
    box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
    border-radius: 4px;

    .info--container {
      margin-top: 25px;
    }

    .repairContainer-titleBox {
      padding: 20px 0;
      margin: 0 20px;
      padding-left: 7px;
      border-bottom: 1px solid #e6eaef;

      .repairContainer-title {
        width: 72px;
        height: 25px;
        font-weight: 600;
        font-size: 18px;
        color: rgba(0, 0, 0, 0.9);
        line-height: 25px;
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
  }
}
</style>
