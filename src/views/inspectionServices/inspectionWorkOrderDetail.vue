<!-- 巡检服务-巡检工单详情 -->
<template>
  <div>
    <BackToLastPage ref="backToLastPage" title="巡检单详情" :lastPageUrl="backUrl" />
    <div class="app-container oder-detail-page contentSetting" v-loading="pageLoading">
      <!-- 单号信息 -->
      <HeadInfo
        type="inspection"
        class="orderDetailContainer"
        :orderDetail="orderDetail"
        :orderNo="orderNo"
        @queryOrderDetail="getOrderDetail"
        :customerQueryFlag="true"
      />
      <!-- 订单信息 -->
      <OrderInfo ref="orderInfo" :orderDetail="orderDetail">
        <!-- 2.8.6 巡检服务-服务商 -->
        <template #tenantName>
          <ItemLine label="服务商" :cont="orderDetail.tenantName"></ItemLine>
        </template>
      </OrderInfo>
      <!-- 器材清单 -->
      <EquipeList
        :firstShowTableRules="firstShowTableRules"
        v-if="showEquipeList"
        :customerQueryFlag="true"
        @refresh="getOrderDetail"
        :allEquipeList="allEquipeList"
      />

      <!-- 验收信息 -->
      <EvaluateInfo v-if="showEvaluateInfo" :orderDetail="orderDetail" />
    </div>
  </div>
</template>
<script>
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'

import ApiInspection from '@/apis/inspection'
import HeadInfo from '@/views/order/publicComponents/headInfo.vue'
import BackToLastPage from '@/components/backToLastPage/index'
import { OrderStatus } from '@/config/enums'
import OrderInfo from '@/views/inspectionOrder/components/orderInfo.vue'
import EquipeList from '@/views/order/publicComponents/equipeList.vue'
import EvaluateInfo from '@/views/order/publicComponents/evaluateInfo.vue'
import Utils from '@/utils'
export default {
  name: 'repairOrderDetail',
  components: {
    BackToLastPage,
    HeadInfo,
    OrderInfo,
    EquipeList,
    EvaluateInfo,
    ItemLine
  },
  data() {
    return {
      pageLoading: false,
      orderDetail: {},
      firstShowTableRules: [
        { label: '器材名称', width: 200, prop: 'name' },
        { label: '品牌', width: 200, prop: 'brand' },
        { label: '型号', width: 200, prop: 'modelNumber' },
        { label: '数量', width: 90, prop: 'installQuantity' },
        // {
        //   label: '来源',
        //   width: 90,
        //   prop: 'type',
        //   width: 90,
        //   render: (val) => (val == 1 ? '信息化' : val == 2 ? '库存' : '其他结算')
        // },
        // { label: '是否结算', prop: 'settled', width: 120, render: (val) => (val ? '是' : '否') },
        { label: '是否甲供', slot: 'reused', prop: 'reused', width: 120, render: (val) => (val ? '是' : '否') } //2.8.2 新增
        // { label: '备注', width: 200, prop: 'memo' }
      ]
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    orderStatusConfig() {
      if (!this.orderDetail.status) return {}
      return OrderStatus[this.orderDetail.status]
    },
    // 是否展示验收信息
    showEvaluateInfo() {
      const { customerOrderStatus, commentInfo } = this.orderDetail
      const closeHasInfo = customerOrderStatus == 'CLOSE' && commentInfo
      if (closeHasInfo) return true
      return ['FINISH'].includes(customerOrderStatus)
    },
    // 是否展示器材列表(判断状态+模块配置+信息化器材列表长度/库存库存器材列表长度)
    showEquipeList() {
      const { moduleConfig } = this.orderDetail
      if (moduleConfig) {
        const hasEquipment = moduleConfig.includes('EQUIPMENT') || moduleConfig.includes('INFORMATIZATION')
        const hasEquipments = this.allEquipeList && this.allEquipeList.length > 0
        return hasEquipment && hasEquipments
      } else {
        return false
      }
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
      return [...equipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments].filter((v) => v.settled)
    },

    backUrl() {
      return this.$route.query.back || '/InspectionWorkOrder'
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
