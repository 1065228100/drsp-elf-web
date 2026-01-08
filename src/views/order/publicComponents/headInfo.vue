<template>
  <div class="order-detail-title-component">
    <div class="icon">
      <p class="scale--item">工单</p>
    </div>
    <p class="order--info"><span class="title-label">单号:</span>{{ orderNo || '' }}</p>
    <orderTag key="customer-status" class="order--tag" v-if="customerQueryFlag" :order-status="customerOrderStatusConfig" size="small" />
    <orderTag key="order-status" class="order--tag" v-else :order-status="orderStatusConfig" size="small" />
    <!-- 修订状态 -->
    <orderTag key="revise-status" class="order--tag" v-if="orderDetail.extStatus" :order-status="orderReviseStatusConfig" size="small" />
    <div class="btn--container">
      <OrderDetailOperates
        :key="orderDetail.status + '-' + (orderDetail.extStatus || '')"
        :handles="filterHandles"
        :previewOrder="previewOrder"
        :finishStatus="finishStatus"
        @tapOperate="tapOperate"
        @previewOrderFn="previewOrderFn"
        :settled="settled"
        :extStatus="orderDetail.extStatus"
      >
        <!-- 完工后修订 -->
        <el-button
          key="revision-reminder"
          :disabled="settled"
          size="small"
          v-if="showExtStatus"
          type="primary"
          @click="changenExtStatus"
          v-hasPermission="'revision'"
          >修订提醒</el-button
        >
        <el-button
          key="evaluate-button"
          v-hasPermission="'evaluate'"
          v-if="orderDetail.customerOrderStatus === 'READY_COMMENT'"
          size="small"
          type="primary"
          @click="rateDialogVisible = true"
          >验收
        </el-button>
        <el-button
          key="dispatch-vehicle"
          v-hasPermission="'dispatchVehicle'"
          v-if="showCarDispatchButton"
          size="small"
          type="primary"
          @click="openCarDispatchDialog"
        >
          {{ dispatchButtonText }}给车辆
        </el-button>
      </OrderDetailOperates>
    </div>
    <!-- 改派 派工 -->
    <el-dialog
      :title="dispatchDialog.isEdit ? '改派' : '派工'"
      :visible.sync="dispatchDialog.show"
      width="800px"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <PublicDispatch
        :type="type"
        :acceptSkipFlag="acceptSkipFlag"
        v-if="dispatchDialog.show"
        :is-edit="dispatchDialog.isEdit"
        :order-no="orderNo"
        :default-provider-id="orderDetail.providerId || ''"
        @cancel="dispatchDialog.show = false"
        @success="onSuccess"
      />
    </el-dialog>
    <!-- 回复工单 -->
    <el-dialog
      title="回复工单"
      :visible.sync="showEditProviderName"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <el-form>
        <el-form-item>
          <el-cascader
            style="width: 240px"
            ref="providerSelectRef"
            :options="providerTree"
            filterable
            :props="{ checkStrictly: true, label: 'name', value: 'id', disabled: 'disable' }"
            v-model="providerArr"
            @change="changeProviderItem"
          ></el-cascader>
        </el-form-item>
        <el-form-item>
          <el-button @click="showEditProviderName = false" type="default">取消</el-button>
          <el-button @click="replyOrder" type="primary">确定</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <!-- 验收工单 -->
    <el-dialog
      title="验收工单"
      :visible.sync="showEstimateOrder"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <CommentOrder :orderNo="orderNo" @success="onSuccess" @cancel="showEstimateOrder = false" />
    </el-dialog>
    <AuditDialog ref="auditDialog" @success="queryOrderDetail" />
    <!-- 维修单电子工单弹窗 -->
    <repair-order-preview-detail
      :customerQueryFlag="customerQueryFlag"
      v-if="wxPreviewVisible"
      :orderNo="orderNo"
      :visible.sync="wxPreviewVisible"
    />
    <!-- 巡检单电子工单弹窗 -->
    <!-- <inspection-order-preview-detail v-if="wxPreviewVisible" :visible.sync="wxPreviewVisible" :orderNo="orderNo" /> -->
    <inspection-order-preview-detail
      :customerQueryFlag="customerQueryFlag"
      v-if="xjPreviewVisible"
      :orderNo="orderNo"
      :visible.sync="xjPreviewVisible"
    />

    <!-- 验收 -->
    <rate-dialog @success="queryOrderDetail" :orderNo="orderNo" :dialogVisible.sync="rateDialogVisible" />
    <!-- 验收 -->
    <car-dispatch-dialog
      :visible.sync="carDispatchDialogVisible"
      :loading="carDispatchLoading"
      @confirm="handleCarDispatchConfirm"
      @cancel="handleCarDispatchCancel"
      :order-no="orderNo"
      :status="orderDetail.status"
      @success="queryOrderDetail"
    />
  </div>
</template>

<script>
import RateDialog from '@/views/maintenanceServices/operationRepairOrderDetail/components/components/RateDialog.vue'

import RepairOrderPreviewDetail from '@/views/OrderPreviewDetail/repairOrderPreviewDetail.vue' // 电子单预览详情

import ApiProvider from '@/apis/provider'
import ApiRepair from '@/apis/repair'
// import ApiInspection from '@/apis/inspection'
import OrderTag from '@/views/order/components/orderTag.vue'
import {
  CustomerOrderStatus,
  CustomerOrderStatusList,
  OrderOperates,
  OrderStatus,
  OrderReviseStatus
} from '@/config/enums'
import ApiOrder from '@/apis/order.js'
import OrderDetailOperates from './orderDetailOperates'
import { orderRemind, orderCancel, orderDiscard, orderBack, orderClose } from '@/script/businessCore'
import PublicDispatch from './publicDispatch'
import CommentOrder from './commentOrder'
import AuditDialog from './auditDialog'
import InspectionOrderPreviewDetail from '../../OrderPreviewDetail/inspectionOrderPreviewDetail.vue'
import CarDispatchDialog from '@/views/order/repair/components/carDispatchDialog.vue'

export default {
  name: 'orderDetailTitle',
  components: {
    OrderTag,
    OrderDetailOperates,
    PublicDispatch,
    CommentOrder,
    AuditDialog,
    RepairOrderPreviewDetail,
    InspectionOrderPreviewDetail,
    RateDialog,
    CarDispatchDialog
  },
  props: ['type', 'orderNo', 'orderDetail', 'isReadyConfirm', 'customerQueryFlag', 'acceptSkipFlag'],
  computed: {
    dispatchButtonText() {
      switch (this.orderDetail.status) {
        case 'READY_DISPATCH':
          return '派单'
        case 'BACK':
          return '改派'
        case 'READY_ACCEPT':
          return '改派'
      }
    },
    // 修订状态
    orderReviseStatusConfig() {
      if (!this.orderDetail.extStatus) {
        return {}
      }
      return OrderReviseStatus[this.orderDetail.extStatus]
    },
    // 客户商订单状态
    customerOrderStatusConfig() {
      if (!this.orderDetail.customerOrderStatus) {
        return {}
      }
      return CustomerOrderStatus[this.orderDetail.customerOrderStatus]
    },
    orderStatusConfig() {
      if (!this.orderDetail.status) {
        return {}
      }
      return OrderStatus[this.orderDetail.status]
    },
    filterHandles() {
      let permissions = []
      if (this.$route.meta && this.$route.meta.permissions) {
        permissions = this.$route.meta.permissions || []
      }
      return this.orderStatusConfig.handles
        ? this.orderStatusConfig.handles.filter((item) => permissions.includes(item.key) || item.allPermit)
        : []
    },
    // 工单状态--完成
    finishStatus() {
      return this.orderDetail.status == 'FINISH' && this.orderDetail.moduleConfig.includes('PERFORMANCE')
    },
    // 预览工单
    previewOrder() {
      // 获取订单详情
      const orderDetail = this.orderDetail
      // 检查订单详情是否存在且有订单号，若没有则直接返回false
      if (!orderDetail || !orderDetail.orderNo) {
        return false
      }

      // 从订单详情中解构出订单号和状态
      const { orderNo, status } = orderDetail

      // 定义有效的订单前缀和状态数组
      const validOrderPrefixes = ['WX', 'XJ'] // 维修单和巡检单
      const validStatuses = ['READY_ACCEPTANCE', 'READY_APPROVE', 'FINISH'] // 待验收、待审核、已完成

      // 检查订单号是否包含有效的前缀且状态是否在有效状态数组中
      // 如果都满足则返回true，否则返回false
      return validOrderPrefixes.some((prefix) => orderNo.includes(prefix)) && validStatuses.includes(status)
    },
    settled() {
      return this.orderDetail.settled
    },
    showExtStatus() {
      return (
        this.orderDetail.status === 'FINISH' &&
        !['READY_REVISE', 'READY_REVISE_APPROVE', 'REJECTED'].includes(this.orderDetail.extStatus)
      )
    },
    showCarDispatchButton() {
      if (!this.orderDetail) {
        return false
      }
      const allowStatus = ['READY_DISPATCH', 'BACK', 'READY_ACCEPT']
      return allowStatus.includes(this.orderDetail.status)
    }
  },
  data() {
    return {
      CustomerOrderStatus,
      CustomerOrderStatusList,
      dispatchDialog: {
        show: false,
        isEdit: false
      },
      providerTree: [],
      showEditProviderName: false,
      showEstimateOrder: false,
      providerArr: [],
      wxPreviewVisible: false, // wx电子单预览
      xjPreviewVisible: false, // xj电子单预览,
      rateDialogVisible: false,
      carDispatchDialogVisible: false,
      carDispatchLoading: false,
      vehicleList: [],
      vehicleEquipmentList: []
    }
  },
  created() {},
  methods: {
    // 工单完工后，需要提示工程师修订 器材等信息
    async changenExtStatus() {
      try {
        const memo = await this.$esPrompt({
          content: `确定修订当前工单？`,
          title: '提示',
          inputName: '',
          rules: { value: [{ required: true, message: '修订原因不能为空', trigger: 'blur' }] },
          maxlength: 120,
          labelWidth: '0px',
          inputType: 'textarea',
          placeholder: '请输入修订原因',
          isShowCustomizeTitle: true
        })
        await ApiOrder.orderPublicUpdateStatus({
          orderNo: this.orderNo,
          memo: memo,
          operationType: 'REMIND'
        })
        // 刷新工单详情
        this.$emit('queryOrderDetail')
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    recommint() {
      this.$refs.resubmitDialog.initData()
    },
    backToLastPage() {
      this.$emit('backToLastPage')
    },
    async cancel() {
      const memo = await this.$esPrompt({
        content: `确定取消当前工单？`,
        title: '提示',
        inputName: '',
        rules: { value: [{ required: true, message: '取消原因不能为空', trigger: 'blur' }] },
        maxlength: 120,
        labelWidth: '0px',
        inputType: 'textarea',
        placeholder: '请输入取消原因',
        isShowCustomizeTitle: true
      })
      ApiOrder.orderPublicCancel({ orderNo: this.orderNo, memo }).then(() => {
        this.$message.success('订单取消成功')
        this.$emit('queryOrderDetail')
      })
    },
    showConfirm() {
      this.$refs.confirmDialog.initData()
    },
    queryOrderDetail() {
      this.$emit('queryOrderDetail')
    },
    tapOperate(key) {
      // 绩效修订
      if (key === 'performanceRevise') {
        const pathObj = {
          repair: '/repairOrder/repairRevise',
          inspection: '/inspectionOrder/inspectionRevise',
          engineering: '/engineeringOrder/engineeringOrderRevise',
          eventOrder: '/eventOrder/eventAudit'
        }
        const query = { orderNo: this.orderDetail.orderNo, performanceRevise: true, isRevise: true }
        this.$router.push({ path: pathObj[this.type], query })
        return
      }
      // return
      if (key === OrderOperates.back.key) {
        this.$router.replace({ path: '/repairOrder' })
      } else if (key === OrderOperates.close.key) {
        orderClose(this, this.orderNo, () => {
          this.queryOrderDetail()
        })
      } else if (key === OrderOperates.cancel.key) {
        orderCancel(this, this.orderNo, () => {
          this.queryOrderDetail()
        })
      } else if (key === OrderOperates.discard.key) {
        orderDiscard(this, this.orderNo, () => {
          this.queryOrderDetail()
        })
      } else if (key === OrderOperates.return.key) {
        orderBack(this, this.orderNo, () => {
          this.queryOrderDetail()
        })
      } else if (key === OrderOperates.dispatch.key) {
        this.dispatchDialog.show = true
        this.dispatchDialog.isEdit = false
      } else if (key === OrderOperates.changeDispatch.key) {
        this.dispatchDialog.isEdit = true
        this.dispatchDialog.show = true
      } else if (key === OrderOperates.reply.key) {
        ApiProvider.providerTree()
          .then((res) => {
            this.providerTree = res.result || []
            this.showEditProviderName = true
            this.providerArr = this.orderDetail.providerId
          })
          .catch(() => {})
      } else if (key === OrderOperates.reminder.key) {
        //催单
        orderRemind(this.orderNo, this)
      } else if (key === OrderOperates.estimate.key) {
        // if (!this.orderDetail.localSourceFlag) {
        //   this.$message.error('银行客户维修单暂不能验收')
        //   return
        // }
        this.showEstimateOrder = true
      } else if (key === OrderOperates.audit.key) {
        // let performance = JSON.parse(JSON.stringify(this.orderDetail.performance || []))
        // let performance = JSON.parse(JSON.stringify(this.$refs.repairModuleDetail.performance || []))
        this.orderDetail.auxiliaryEquipments &&
          this.orderDetail.auxiliaryEquipments.forEach((item) => {
            item.equipmentName = item.name
          })
        const pathObj = {
          repair: '/repairOrder/repairAudit',
          inspection: '/inspectionOrder/inspectionAudit',
          engineering: '/engineeringOrder/engineeringOrderAudit',
          eventOrder: '/eventOrder/eventAudit'
        }
        console.log(1)
        const query = { orderNo: this.orderDetail.orderNo, isShowAll: true }
        this.$router.push({ path: pathObj[this.type], query })
      } else if (key === OrderOperates.revise.key) {
        const pathObj = {
          repair: '/repairOrder/repairRevise',
          inspection: '/inspectionOrder/inspectionRevise',
          engineering: '/engineeringOrder/engineeringOrderRevise',
          eventOrder: '/eventOrder/eventAudit'
        }
        console.log(2)
        const query = { orderNo: this.orderDetail.orderNo, isRevise: true }
        this.$router.push({ path: pathObj[this.type], query })
      }
    },
    // 回复
    async replyOrder() {
      const providerId = Array.isArray(this.providerArr)
        ? this.providerArr[this.providerArr.length - 1]
        : this.providerArr
      try {
        await this.$esConfirm({ content: `将给客户回复消息，是否继续` })
        this.pageLoading = true
        await ApiRepair.orderReply({ orderNo: this.orderNo, providerId })
        this.pageLoading = false
        this.$message.success('操作成功')
        this.showEditProviderName = false
        this.queryOrderDetail()
      } catch (err) {
        this.pageLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    // 回复工单内改变服务站
    changeProviderItem(item) {
      const refS = this.$refs['providerSelectRef']
      if (item && refS && refS.toggleDropDownVisible) {
        refS.toggleDropDownVisible()
      }
    },
    onSuccess() {
      this.showEstimateOrder = false
      this.dispatchDialog.show = false
      this.queryOrderDetail()
    },
    // 预览工单
    previewOrderFn() {
      if (this.orderNo.includes('WX')) {
        this.wxPreviewVisible = true
      }
      if (this.orderNo.includes('XJ')) {
        this.xjPreviewVisible = true
      }
    },
    openCarDispatchDialog() {
      this.carDispatchDialogVisible = true
      if (!this.vehicleList.length) {
        this.fetchCarDispatchData()
      }
    },
    async fetchCarDispatchData() {
      // TODO: 待接入车辆及库存接口
      try {
        this.carDispatchLoading = true
        // 预留接口调用位置
      } finally {
        this.carDispatchLoading = false
      }
    },
    handleCarDispatchConfirm(payload) {
      this.$emit('dispatchCarOrder', payload)
      this.carDispatchDialogVisible = false
    },
    handleCarDispatchCancel() {
      this.carDispatchDialogVisible = false
    }
  }
}
</script>

<style scoped lang="scss">
.order-detail-title-component {
  padding: 24px 20px;
  background: #fff;

  height: 72px;
  background: #ffffff;
  box-shadow: 0px 0px 17px 0px rgba(12, 31, 80, 0.08);
  border-radius: 4px;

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

.icon {
  width: 24px;
  height: 24px;
  background: linear-gradient(162deg, #995df1 0%, #db94e6 100%);
  display: inline-block;
  font-family: PingFangSC-Medium;
  font-size: 12px;
  color: #ffffff;
  line-height: 24px;
  text-align: left;
  font-style: normal;
  text-align: center;
  border-radius: 50%;
  position: relative;
  top: -2px;

  .scale--item {
    transform: scale(0.66);
  }
}

.order--info {
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.9);
  line-height: 20px;
  text-align: left;
  font-style: normal;
  display: inline-block;
  vertical-align: top;
  margin-left: 4px;
  margin-top: 2px;
}

.order--tag {
  vertical-align: top;
  margin-left: 12px;
  margin-top: 2px;
}

.btn--container {
  display: inline-block;
  float: right;
  position: relative;
  top: -3px;
}

.el-button:not(.el-button--small):not(.el-button--mini):not(.el-button--text) {
  padding: 0 17px;
  line-height: 31px;
  height: 32px;
}

.order-detail-operates-component {
  margin: 0 !important;
}
</style>
