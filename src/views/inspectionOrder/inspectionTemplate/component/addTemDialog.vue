<template>
  <el-dialog :close-on-click-modal="false" title="添加巡检模板" :visible.sync="show" width="580px"
    :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
    <el-form size="small" :model="addFormData" :rules="formRules" ref="addForm" @submit.native.prevent>
      <FormInput prop="name" title="模板名称" placeholder="请输入巡检模板名称" v-model="addFormData.name" maxlength="30"></FormInput>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button size="small" @click="beforeClose()">取消</el-button>
      <el-button size="small" type="primary" :loading="loading" @click="submit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { FormInput } from "@/components/form"
import ApiInspection from '@/apis/inspection'
export default {
  name: 'AddTemDialog',
  components: { FormInput },
  data() {
    return {
      show: false,
      addFormData: {
        name: ''
      },
      formRules: {
        name: [
          { required: true, message: '请输入巡检模板名称', trigger: 'blur' },
          { min: 2, max: 30, message: '巡检模板名称长度限制2~30个字符', trigger: 'blur' },
        ]
      },
      loading: false
    }
  },
  created() {

  },
  mounted() {

  },
  methods: {
    submit() {
      this.$refs.addForm.validate().then(async valid => {
        try {
          if (!valid) return false
          this.loading = true
          await ApiInspection.inspectiontemplateCreate(this.addFormData)
          this.$message.success('添加模板成功！')
          this.$emit('success')
          this.beforeClose()
        } catch (err) {
          err.errMsg && this.$message.error(err.errMsg)
          this.loading = false
        }
      })
    },
    beforeClose() {
      this.loading = false
      this.show = false
      this.addFormData = {
        name: ''
      }
      this.$refs.addForm.resetFields()
    }
  },
}
</script>
<style lang='scss' scoped>
/deep/ .el-input input {
  width: 400px;
}

/deep/ .el-form .el-form-item .el-form-item__content {
  display: inline-block;
}
</style>