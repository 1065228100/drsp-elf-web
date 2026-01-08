<template>
  <el-dialog :close-on-click-modal="false" title="添加工程事项" :visible.sync="show" width="580px"
    :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
    <el-form label-width="90px" :model="formData" :rules="formRules" ref="addForm" @submit.native.prevent>
      <FormInput prop="taskTypeName" title="事项名称" placeholder="请输入工程事项名称" v-model="formData.taskTypeName"
        maxlength="30"></FormInput>
      <FormInput prop="memo" title="描述" type="textarea" placeholder="请输入描述" v-model="formData.memo" maxlength="120">
      </FormInput>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button size="small" @click="beforeClose()">取消</el-button>
      <el-button size="small" type="primary" :loading="loading" @click="submit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { FormInput } from "@/components/form"
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
export default {
  name: 'AddTemDialog',
  components: { FormInput },
  data() {
    return {
      show: false,
      formData: {
        taskTypeName: '',
        memo: ''
      },
      formRules: {
        taskTypeName: [
          { required: true, message: '请输入工程事项名称', trigger: 'blur' },
          { min: 2, max: 30, message: '工程事项名称长度限制2~30个字符', trigger: 'blur' },
        ]
      },
      loading: false
    }
  },
  methods: {
    submit() {
      this.$refs.addForm.validate().then(async valid => {
        try {
          if (!valid) return false
          this.loading = true
          await ApiBaseConfig.matterTypeCreate(this.formData)
          this.$message.success('添加工程事项成功！')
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
      this.formData = {
        taskTypeName: '',
        memo: ''
      }
      this.$refs.addForm.resetFields()
    }
  },
}
</script>
<style lang='scss' scoped></style>