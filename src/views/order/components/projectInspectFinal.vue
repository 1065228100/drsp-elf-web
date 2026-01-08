<template>
  <div class="project-inspect-final-component" v-cLoading="loading">
    <el-form ref="finalInspect" :model="listForm" :rules="formRules" size="small" label-width="120px">
      <el-form-item label="终审结果">
        <el-radio-group v-model="listForm.result" porp="result">
          <el-radio :label="true">同意验收</el-radio>
          <el-radio :label="false">退回整改</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="决算费用" prop="finalAccountFee">
        <el-input placeholder="请输入决算费用" v-model="listForm.finalAccountFee" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="tapSure">确定</el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { positiveNumberValidator } from '@/utils/validators'
import Utils from '@/utils'
import ApiProject from '@/apis/project'

const formRules = {
  result: [{ required: true, message: '请选择审核意见'}],
  finalAccountFee: [{ required: true, validator: positiveNumberValidator }]
}
export default {
  name: 'projectInspectFinal',
  props: {
    orderNo: String
  },
  data() {
    return {
      loading: false,
      formRules,
      listForm: {
        result: true,
        finalAccountFee: ''
      }
    }
  },
  methods: {
    tapSure() {
      this.$refs['finalInspect'].validate((valid) => {
        if (valid) {
          let params = {
            ...this.listForm,
            orderNo: this.orderNo,
            finalAccountFee: Utils.yuan2li(this.listForm.finalAccountFee)
          }
          this.loading = true
          ApiProject.finalAudit(params)
            .then(() => {
              //终审
              this.loading = false
              this.$message.success('提交成功')
              this.$emit('success')
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    }
  }
}
</script>

<style scoped></style>
