<!--
 * @Descripttion: 退回弹窗
 * @Author: hehua
 * @Date: 2023-10-29 14:22:02
 * @LastEditors: hehua
 * @LastEditTime: 2023-10-29 17:35:17
-->
<template>
  <el-dialog
    title="退回原因"
    :visible.sync="show"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    :lock-scroll="true"
    width="450px"
    append-to-body
  >
    <div>
      <el-form ref="reasonForm" :model="reasonForm" size="small" label-width="90px" :rules="reasonRules">
        <el-form-item label="退回原因：" prop="reason" style="margin-bottom: 0">
          <el-input
            show-word-limit
            v-model="reasonForm.reason"
            placeholder="请输入退回原因"
            :maxlength="100"
          ></el-input>
        </el-form-item>
      </el-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button size="small" :loading="reasonLoading" type="primary" @click="reasonConfirm">确定</el-button>
      <el-button size="small" @click="reasonCancel">取消</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'

export default {
  name: 'BakDialog',
  components: {},
  data() {
    return {
      show: false, //退回原因弹窗开关
      reasonLoading: false,
      ///退回弹窗表单
      reasonForm: { reason: '' },
      reasonRules: {
        reason: [
          { required: true, message: '退回原因不能为空', trigger: 'change', whitespace: true },
          { max: 100, message: '长度不能超过100', trigger: 'change' },
        ],
      },
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
  },
  methods: {
    openDialog() {
      this.show = true
      this.reasonForm.reason = ''
    },
    ///退回弹窗 - 确认
    reasonConfirm() {
      this.$refs['reasonForm'].validate(async (valid) => {
        if (!valid) return false
        this.reasonLoading = true
        try {
          await ApiOrder.orderReject({
            orderNo: this.orderNo,
            memo: this.reasonForm.reason,
          })
          this.reasonLoading = false
          this.show = false
          this.$message.success('退回成功')
          this.$router.push(`/allEngineering/engineeringDetail?orderNo=${this.orderNo}`)
          this.reasonForm.reason = ''
        } catch (err) {
          this.$log.error(err)
          this.reasonLoading = false
          this.show = false
          err.errMsg && this.$message.error(err.errMsg)
        }
      })
    },
    ///退回弹窗 - 取消
    reasonCancel() {
      this.show = false
      this.reasonForm.reason = ''
    },
  },
}
</script>
<style lang="scss" scoped></style>
