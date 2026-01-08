<template>
  <div class="order-detail-title-component">
    <div class="icon">
      <p class="scale--item">工单</p>
    </div>
    <p class="order--info"><span class="title-label">单号:</span>{{ orderNo || '' }}</p>
    <orderTag class="order--tag" v-if="orderStatusConfig" :order-status="orderStatusConfig" size="small" />
    <div class="btn--container">
      <OrderDetailOperates :finishStatus="finishStatus" :handles="filterHandles" @tapOperate="tapOperate" />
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
  </div>
</template>

<script>
import ApiProvider from '@/apis/provider'
import ApiRepair from '@/apis/repair'
import ApiInspection from '@/apis/inspection'
import OrderTag from '@/views/order/components/orderTag.vue'
import { CustomerOrderStatus, CustomerOrderStatusList, OrderOperates, OrderDetailStatus } from '@/config/enums'
import ApiOrder from '@/apis/order.js'
import OrderDetailOperates from './orderDetailOperates'
import { orderRemind, orderCancel, orderDiscard, orderBack, detailOrderClose } from '@/script/businessCore'
import PublicDispatch from './publicDispatch'
import CommentOrder from './commentOrder'
import AuditDialog from './auditDialog'

export default {
  name: 'orderDetailTitle',
  components: { OrderTag, OrderDetailOperates, PublicDispatch, CommentOrder, AuditDialog },
  props: ['type', 'orderNo', 'orderDetail', 'isReadyConfirm'],
  computed: {
    // orderStatusConfig() {
    //   if (!this.orderDetail.customerOrderStatus) {
    //     return {}
    //   }
    //   return CustomerOrderStatus[this.orderDetail.customerOrderStatus]
    // },
    orderStatusConfig() {
      if (!this.orderDetail.status) {
        return {}
      }
      return OrderDetailStatus[this.orderDetail.status]
    },
    filterHandles() {
      // let permissions = []
      // if (this.$route.meta && this.$route.meta.permissions) {
      //   permissions = this.$route.meta.permissions || []
      // }
      // console.log(permissions, 'permissions')
      // console.log(this.orderStatusConfig.handles, 'this.orderStatusConfig.handles')
      return this.orderStatusConfig.handles
      // return this.orderStatusConfig.handles
      //   ? this.orderStatusConfig.handles.filter((item) => permissions.includes(item.key) || item.allPermit)
      //   : []
    },
    // 工单状态--完成
    finishStatus() {
      return this.orderDetail.status == 'FINISH' && this.orderDetail.moduleConfig.includes('PERFORMANCE')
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
      providerArr: []
    }
  },
  methods: {
    recommint() {
      this.$refs.resubmitDialog.initData()
    },
    backToLastPage() {
      this.$emit('backToLastPage')
    },
    async cancel() {
      // await this.$esConfirm({ content: `是否取消订单？` })
      let rules = {
        value: [{ required: true, message: '取消原因不能为空', trigger: 'blur' }]
      }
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
          inspection: '/eventOrder/eventAudit' // 工单修订
        }
        const query = { orderNo: this.orderDetail.orderNo, isRevise: true, performanceRevise: true }
        this.$router.push({ path: pathObj[this.type], query })
        return
      }
      if (key === OrderOperates.back.key) {
        this.$router.replace({ path: '/repairOrder' })
      } else if (key === OrderOperates.close.key) {
        detailOrderClose(this, this.orderNo, () => {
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
        this.orderDetail.auxiliaryEquipments = this.orderDetail.auxiliaryEquipments || []
        this.orderDetail.auxiliaryEquipments.forEach((item) => {
          item.equipmentName = item.name
        })
        const pathObj = {
          repair: '/repairOrder/repairAudit',
          inspection: '/eventOrder/eventAudit' // 审核
        }
        const query = { orderNo: this.orderDetail.orderNo, isShowAll: true }
        this.$router.push({ path: pathObj[this.type], query })
      } else if (key === OrderOperates.revise.key) {
        const pathObj = {
          repair: '/repairOrder/repairRevise',
          inspection: '/eventOrder/eventAudit' // 工单修订
        }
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
    }
  }
}
</script>

<style scoped lang="scss">
.order-detail-title-component {
  padding: 24px 20px;
  background: #fff;
  height: 72px;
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
