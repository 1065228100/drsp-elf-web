<template>
  <div>
    <backToLastPage ref="backToLastPage" title="事项单详情" :lastPageUrl="lastPageUrl" />
    <div class="app-container oder-detail-page contentSetting" v-loading="pageLoading">
      <!-- 单号信息 -->
      <HeadInfo
        type="eventOrder"
        class="orderDetailContainer"
        :orderDetail="orderDetail"
        :orderNo="orderNo"
        @queryOrderDetail="getOrderDetail"
      />
      <!-- 订单信息 -->
      <OrderInfo ref="orderInfo" :orderDetail="orderDetail" />
      <!-- 器材清单 -->
      <!-- <EquipeList v-if="showEquipeList" :allEquipeList="allEquipeList" /> -->
      <!-- 绩效信息 -->
      <PerformanceInfo v-if="showPerformance" :performance="orderDetail.performance" />
      <!-- 交通补贴 -->
      <TrafficSubsidyInfo :orderDetail="orderDetail" />
      <!-- 验收信息 -->
      <EvaluateInfo v-if="showEvaluateInfo" :orderDetail="orderDetail" />
    </div>
  </div>
</template>
<script>
import Api from '@/apis/eventOrder'
// import HeadInfo from '../components/headInfo.vue'
import HeadInfo from '@/views/order/publicComponents/headInfo.vue'

import backToLastPage from '@/components/backToLastPage/index'
import { OrderStatus } from '@/config/enums'
import OrderInfo from '@/views/eventOrder/components/orderInfo.vue'
// import EquipeList from "@/views/order/publicComponents/equipeList.vue"
import EvaluateInfo from '@/views/order/publicComponents/evaluateInfo.vue'
import PerformanceInfo from '@/views/order/publicComponents/performanceInfo.vue'
import Utils from '@/utils'
import ApiMatter from '@/apis/matter'
import TrafficSubsidyInfo from '@/views/order/publicComponents/trafficSubsidyInfo.vue'
export default {
  name: 'repairOrderDetail',
  components: {
    backToLastPage,
    HeadInfo,
    OrderInfo,
    // EquipeList,
    EvaluateInfo,
    PerformanceInfo,
    TrafficSubsidyInfo
  },
  data() {
    return {
      pageLoading: false,
      orderDetail: {},
      lastPageUrl: '/eventOrder' // 返回上一页的地址
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    orderStatusConfig() {
      if (!this.orderDetail.status) {
        return {}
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
    }
  },
  mounted() {
    this.getOrderDetail()
  },
  methods: {
    queryOrderDetail() {
      this.pageLoading = true
      const promiseList = [
        ApiMatter.matterOrderDetail({ orderNo: this.orderNo }),
        ApiOrder.orderEvents({ orderNo: this.orderNo })
      ]
      Promise.all(promiseList)
        .then((result) => {
          this.pageLoading = false
          this.orderDetail = result[0] || {}
          result[0].priorityColor = keyToKey(result[0].priorityLevel, orderPriorityList, 'color')
          result[0].priorityLevel = keyToLabel(result[0].priorityLevel, orderPriorityList)
          this.orderDetail.statusObj = this.formatStatus(this.orderDetail.status)
          this.orderEventList = result[1].result || []
          //这里不判断 尝试去请求验收信息
          // this.queryCommentInfo()
        })
        .catch((err) => {
          this.$log.error(err)
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    formatStatus(val) {
      let statusObj = OrderStatusList.find((x) => {
        return x.key == val
      })
      if (statusObj) {
        return statusObj
      }
      return {}
    },
    //获取详情
    async getOrderDetail() {
      try {
        this.pageLoading = true
        const data = await Api.getItemSheetDetail({ orderNo: this.orderNo })
        this.pageLoading = false
        data.startTimeDesc = Utils.timeFormat(data.startTime, 'YYYY-MM-DD')
        data.endTimeDesc = Utils.timeFormat(data.endTime, 'YYYY-MM-DD')
        data.finishTimeDesc = Utils.timeFormat(data.finishTime, 'YYYY-MM-DD HH:mm')
        this.orderDetail = data
        console.log(this.orderDetail, 'this.orderDetail')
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
.oder-detail-page {
  padding: 0 20px 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;

  .orderDetailContainer {
    margin-top: 20px;
  }

  .module {
    background-color: #fff;
    position: relative;
    border-radius: 5px;
  }

  .project-head {
    .title-line {
      padding: 15px 20px;
      background: #f4f7fd;

      .order-icon {
        font-size: 20px;
        color: #0086fa;
        margin-right: 15px;
      }

      font-size: 18px;
      font-family: PingFangSC-Medium;

      .title-label {
        padding-right: 5px;
      }
    }

    .header-content {
      padding-left: 40px;
      padding-top: 20px;
      padding-bottom: 20px;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-start;
    }

    .operate-box {
      position: absolute;
      top: 85px;
      right: 30px;
      height: 40px;
      width: 600px;
      text-align: right;
    }

    .menu-list {
      display: flex;
      height: 40px;
      line-height: 40px;

      .menu-item {
        font-size: 15px;
        color: #1890ff;
        width: 64px;
        cursor: pointer;
        text-align: center;
        margin-right: 40px;

        &.active {
          border-bottom: 2px solid #1890ff;
        }
      }
    }
  }

  .project-content {
    margin-top: 20px;
  }
}
</style>
