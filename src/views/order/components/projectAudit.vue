<template>
  <div class="project-audit-component" v-cLoading="loading">
    <!--  工程单审核  -->
    <el-form size="small" label-width="110px">
      <el-form-item label="项目立项审核">
        <el-radio-group v-model="result">
          <el-radio :label="true">审核通过</el-radio>
          <el-radio :label="false">不通过</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="tapSubmit">确定</el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import ApiProject from '@/apis/project'

export default {
  name: 'projectAudit',
  data() {
    return {
      loading: false,
      result: true
    }
  },
  props: {
    orderNo: {
      type: String,
      required: true
    }
  },
  methods: {
    tapSubmit() {
      //审核
      this.loading = true
      ApiProject.orderAudit({
        orderNo: this.orderNo,
        result: this.result
      })
        .then(() => {
          this.loading = false
          this.$message.success('提交成功')
          this.$emit('success')
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style scoped></style>
