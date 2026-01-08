<template>
  <div class="monitor-model-modify-component" v-cLoading="loading">
    <el-form ref="queryRef" size="small" label-width="80px">
      <el-form-item :label="'模板名称'">
        <el-select v-model="templateId">
          <el-option v-for="(item, index) in modelList" :key="index" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="second" @click="$emit('handle-close')">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import ApiProcess from '@/apis/process'

export default {
  props: {
    operatingRow: Object,
    id: String | Number,
    defaultTemplateId: String | Number,
    modelList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      loading: false,
      templateId: ''
    }
  },
  mounted() {
    this.templateId = this.defaultTemplateId
  },
  methods: {
    handleConfirm() {
      this.loading = true
      ApiProcess.maintainPlanTemplateModify({ maintainPlanId: this.id, templateId: this.templateId })
        .then(() => {
          this.loading = false
          this.$message.success('修改成功')
          this.$emit('onSuccess')
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.monitor-button-group {
  margin-top: 40px;
  margin-left: 70px;
}

.load-more {
  padding: 20px 0;
  color: #999;
  text-align: center;
  cursor: pointer;
}
</style>

<style lang="scss">
.template-row {
  cursor: pointer;
}
</style>
