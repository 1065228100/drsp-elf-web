<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-07-04 14:48:56
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-24 15:50:08
-->
<template>
  <el-dialog title="退回原因" :visible.sync="show" custom-class="contentSettingDialog" :close-on-click-modal="false"
    :lock-scroll="true" width="450px" @close="closeReject">
    <div>
      <el-form ref="rejectForm" :model="rejectForm" size="small" :rules="rules" label-width="90px">
        <el-form-item label="退回原因：" prop="reason" style="margin-bottom: 0">
          <el-input show-word-limit v-model="rejectForm.reason" placeholder="请输入退回原因" :maxlength="100"></el-input>
        </el-form-item>
      </el-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button :loading="loading" size="small" @click="closeReject">取消</el-button>
      <el-button :loading="loading" size="small" type="primary" @click="confirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'
export default {
  name: 'BackDialog',
  components: {},
  props: ['type', 'orderDetail'],
  data() {
    return {
      show: false,
      rejectForm: { reason: '' },
      rules: {
        reason: [
          { required: true, message: '输入内容不能为空', trigger: 'change', whitespace: true },
          { max: 100, message: '长度不能超过100', trigger: 'change' }
        ]
      },
      loading: false
    }
  },
  methods: {
    openDialog() {
      this.show = true
      this.rejectForm.reason = ''
    },
    //4.1 退回弹窗 - 取消按钮点击事件
    closeReject() {
      this.show = false
      this.$refs.rejectForm.resetFields()
    },
    //4.2 退回弹窗 - 确定按钮点击事件
    confirm() {
      this.$refs.rejectForm.validate(async (valid) => {
        if (!valid) return false
        try {
          if (!this.rejectForm.reason) return this.$message.error('退回原因不能为空')
          this.loading = true
          let param = { orderNo: this.orderDetail.orderNo, memo: this.rejectForm.reason }
          await ApiOrder.orderReject(param)
          this.$emit('success')
          this.show = false
          this.loading = false
          this.cancle()
        } catch (err) {
          this.$log.error(err)
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        }
      })
    },
    cancle() {
      this.show = false
      this.rejectForm.reason = false
      this.$emit('cancel')
    },
  },
}
</script>
<style lang='scss' scoped>
.backDialog {}
</style>