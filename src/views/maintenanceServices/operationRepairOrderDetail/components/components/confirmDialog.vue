<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-05-29 16:32:53
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-25 17:41:17
-->
<template>
  <el-dialog
    title="审批"
    :visible.sync="dialogVisible"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    append-to-body
  >
    <createForm
      :source="source"
      v-if="dialogVisible"
      ref="createForm"
      api="repairOrderConfirm"
      :orderNo="orderNo"
      :successInfo="successInfo"
      :isReadyConfirm="isReadyConfirm"
    />
    <div class="operation--container">
      <!-- <el-button @click="dialogVisible = false">取消</el-button> -->
      <el-button @click="orderCancel" v-hasPermission="'cancel'">取消</el-button>
      <el-button @click="orderReturn" v-if="showOrderReturn" v-hasPermission="'return'">驳回</el-button>
      <el-button type="primary" @click="tapSubmit">通过</el-button>
    </div>
    <cancel-dialog
      ref="cancelDialog"
      v-if="cancelDialogVisible"
      :orderNo="orderNo"
      @updateDialogVisible="updateDialogVisible"
      :title="title"
      :dialogVisible="cancelDialogVisible"
    />
  </el-dialog>
</template>
<script>
import CancelDialog from './CancelDialog.vue'
import createForm from '@/views/maintenanceServices/operationRepairOrderCreate/createForm.vue'
import ApiCustomerOrder from '@/apis/customerOrder'
import ApiOrder from '@/apis/order'
export default {
  name: 'repairCreate',
  components: { createForm, CancelDialog },
  props: ['orderNo', 'isReadyConfirm', 'source'],
  data() {
    return {
      dialogVisible: false,
      cancelDialogVisible: false,
      successInfo: {
        msg: '工单已通过审批',
        path: '/repairOrder/toDoOrder'
      },
      title: '取消'
    }
  },
  computed: {
    // 服务商发起待确认的单子只能确认和取消，不能驳回，可通过当前用户租户ID和工单的租户ID来进行判断是否展示。
    showOrderReturn() {
      return this.source == 0
    }
  },
  mounted() {},
  methods: {
    async updateDialogVisible(cancelDialogVisible, closeDialogVisible) {
      this.cancelDialogVisible = cancelDialogVisible

      this.dialogVisible = closeDialogVisible
      this.$emit('queryOrderDetail')

      // let memo = ''
      // if (memoForm) {
      //   const { cancelReason, otherReason } = memoForm
      //   memo = otherReason ? otherReason : cancelReason
      // }
      // try {
      //   if (this.title === '取消') {
      //     await ApiOrder.orderPublicCancel({ orderNo: this.orderNo, memo })
      //   } else {
      //     await ApiCustomerOrder.orderReturn({ orderNo: this.orderNo, memo })
      //   }
      //   this.$message.success(`工单已成功${this.title}`)
      //   this.$emit('queryOrderDetail')
      //   this.dialogVisible = false // 审批弹窗关闭
      // } catch (error) {
      //   error.message && this.$message.error(error.message)
      // }
    },
    initData() {
      this.dialogVisible = true
      setTimeout(() => {
        this.$refs.createForm.getInitialData()
      })
    },
    tapSubmit() {
      this.$refs.createForm.tapSubmit()
    },
    async orderReturn() {
      this.cancelDialogVisible = true
      this.title = '驳回'

      // return
      // const memo = await this.$esPrompt({
      //   content: `确定驳回当前工单？`,
      //   title: '提示',
      //   inputName: '',
      //   rules: { value: [{ required: true, message: '驳回原因不能为空', trigger: 'blur' }] },
      //   maxlength: 120,
      //   labelWidth: '0px',
      //   inputType: 'textarea',
      //   placeholder: '请输入驳回原因',
      //   isShowCustomizeTitle: true
      // })
      // ApiCustomerOrder.orderReturn({ orderNo: this.orderNo, memo }).then(() => {
      //   this.$message.success('工单已成功驳回')
      //   this.dialogVisible = false
      //   this.$emit('queryOrderDetail')
      // })
    },
    //公共取消接口 orderNo订单编号,memo备注
    async orderCancel() {
      this.title = '取消'
      this.cancelDialogVisible = true
      console.log('showReturn')
      // return
      // // await this.$esConfirm({ content: `是否取消订单？` })
      // // await ApiOrder.orderPublicCancel({ orderNo: this.orderNo })
      // // this.$message.success('工单已成功取消')
      // // this.dialogVisible = false
      // // this.$emit('queryOrderDetail')

      // let rules = {
      //   value: [{ required: true, message: '取消原因不能为空', trigger: 'blur' }]
      // }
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
      // await ApiOrder.orderPublicCancel({ orderNo: this.orderNo, memo })
      // this.$message.success('订单取消成功')
      // this.dialogVisible = false
      // this.$emit('queryOrderDetail')
    }
  }
}
</script>
<style scoped lang="scss">
.operation--container {
  display: inline-block;
  margin-left: 120px;
}
</style>
