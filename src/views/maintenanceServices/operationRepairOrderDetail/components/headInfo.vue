<template>
  <div class="order-detail-title-component">
    <div class="icon">
      <div class="scale--item">工单</div>
    </div>
    <span class="order--info">
      <span class="title-label">单号:</span>
      {{ orderNo || '' }}
    </span>
    <order-tag class="order--tag" v-if="orderStatusConfig" :order-status="orderStatusConfig" size="small" />
    <div class="btn--container">
      <!-- 2.8.2-预览下载 -->
      <el-button type="primary" v-hasPermission="'previewOrder'" v-if="previewOrder" @click="previewOrderFn"
        >预览下载</el-button
      >
      <!-- 2.8.2-预览下载 -->
      <el-button v-hasPermission="'resubmit'" v-if="showRecommintBtn" type="primary" @click="recommint()"
        >重新提交</el-button
      >

      <el-button v-hasPermission="'cancel'" v-if="showCancelBtn" type="plain" @click="cancel">取消</el-button>
      <!-- v-hasPermission="'confirm'" -->
      <el-button v-hasPermission="'confirm'" v-if="showConfirmBtn" type="primary" @click="showConfirm()"
        >审批</el-button
      >
      <!-- <el-button v-hasPermission="'return'" v-if="showConfirmBtn" @click="showReturn">驳回</el-button> -->
      <el-button
        type="primary"
        v-hasPermission="'evaluate'"
        @click="showComment"
        v-if="orderDetail.customerOrderStatus === 'READY_COMMENT' && !this.isReadyConfirm"
        >验收</el-button
      >
    </div>
    <confirmDialog
      :source="orderDetail.source"
      ref="confirmDialog"
      :isReadyConfirm="isReadyConfirm"
      :orderNo="orderNo"
      @queryOrderDetail="queryOrderDetail"
    />
    <resubmitDialog ref="resubmitDialog" :orderNo="orderNo" @queryOrderDetail="queryOrderDetail" />
    <!--  取消 -->
    <cancel-dialog
      v-if="cancelDialogVisible"
      :orderNo="orderNo"
      @updateDialogVisible="updateDialogVisible"
      :title="title"
      :dialogVisible="cancelDialogVisible"
    />
    <!--  取消 -->
    <!-- 验收 -->
    <rate-dialog @success="queryOrderDetail" :orderNo="orderNo" :dialogVisible.sync="rateDialogVisible" />
    <!-- 验收 -->
    <!-- 维修单电子工单弹窗 -->
    <repair-order-preview-detail
      :customerQueryFlag="true"
      v-if="previewVisible"
      :orderNo="orderNo"
      :visible.sync="previewVisible"
    />
  </div>
</template>

<script>
// import OrderTag from './components/orderTagDetail'
import OrderTag from '../../components/orderTag'
import { CustomerOrderStatus, CustomerOrderStatusList } from '@/config/enums'
import ApiOrder from '@/apis/order.js'
import resubmitDialog from './components/resubmitDialog'
import confirmDialog from './components/confirmDialog'
import CancelDialog from './components/CancelDialog.vue'
import RateDialog from './components/RateDialog.vue'
import RepairOrderPreviewDetail from '@/views/OrderPreviewDetail/repairOrderPreviewDetail.vue' // 电子单预览详情

export default {
  name: 'orderDetailTitle',
  components: { OrderTag, resubmitDialog, confirmDialog, CancelDialog, RateDialog, RepairOrderPreviewDetail },
  props: ['orderNo', 'orderDetail', 'isReadyConfirm'],
  computed: {
    orderStatusConfig() {
      if (!this.orderDetail.customerOrderStatus) return {}
      return CustomerOrderStatus[this.orderDetail.customerOrderStatus]
    },
    showRecommintBtn() {
      return ['REJECTED'].includes(this.orderDetail.customerOrderStatus) && !this.isReadyConfirm
    },
    showCancelBtn() {
      return (
        ['REJECTED', 'READY_HANDLE', 'READY_CONFIRM'].includes(this.orderDetail.customerOrderStatus) &&
        !this.isReadyConfirm
      )
    },
    showConfirmBtn() {
      return ['READY_CONFIRM'].includes(this.orderDetail.customerOrderStatus) && this.isReadyConfirm
    },
    // 预览工单
    previewOrder() {
      const { status, orderNo } = this.orderDetail

      //待验收、待审核、已完工
      return status == 'READY_ACCEPTANCE' || status == 'READY_APPROVE' || (status == 'FINISH' && orderNo.includes('WX'))
    }
  },
  data() {
    return {
      CustomerOrderStatus,
      CustomerOrderStatusList,
      cancelDialogVisible: false,
      title: '取消',
      rateDialogVisible: false,
      previewVisible: false
    }
  },
  methods: {
    // updateRateVisible(rateDialogVisible) {
    //   this.rateDialogVisible = rateDialogVisible
    //   this.$emit('queryOrderDetail')
    // },
    updateDialogVisible(cancelDialogVisible) {
      this.cancelDialogVisible = cancelDialogVisible
      this.$emit('queryOrderDetail')
    },
    // 显示验收弹窗
    showComment() {
      this.rateDialogVisible = true
      console.log('showComment')
    },
    // 显示驳回弹窗
    showReturn() {
      this.title = '驳回'
      this.cancelDialogVisible = true
      console.log('showReturn')
    },
    recommint() {
      this.$refs.resubmitDialog.initData()
    },
    backToLastPage() {
      this.$emit('backToLastPage')
    },
    async cancel() {
      console.log('取消')
      this.title = '取消'
      this.cancelDialogVisible = true
      // this.$refs.confirmDialog.title = '取消'
      // this.$refs.confirmDialog.cancelDialogVisible = true
      // const memo = await this.$esPrompt({
      //   content: `确定取消当前工单？`,
      //   title: '提示',
      //   inputName: '',
      //   rules: { value: [{ required: true, message: '取消原因不能为空', trigger: 'blur' }] },
      //   maxlength: 120,
      //   labelWidth: '0px',
      //   inputType: 'textarea',
      //   placeholder: '请输入取消原因',
      //   isShowCustomizeTitle: true
      // })
      // ApiOrder.orderPublicCancel({ orderNo: this.orderNo, memo }).then(() => {
      //   this.$message.success('订单取消成功')
      //   this.$emit('queryOrderDetail')
      // })
    },
    showConfirm() {
      this.$refs.confirmDialog.initData()
    },
    queryOrderDetail() {
      this.$emit('queryOrderDetail')
    },
    // 预览工单
    previewOrderFn() {
      this.previewVisible = true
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
</style>
