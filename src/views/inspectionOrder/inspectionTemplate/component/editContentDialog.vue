<!--
 * @Descripttion: 编辑巡检内容
 * @Author: hehua
 * @Date: 2024-06-18 15:32:27
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-25 15:57:10
-->
<template>
  <el-dialog :close-on-click-modal="false" title="编辑巡检内容" :visible.sync="show" width="580px"
    :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
    <el-form size="small" :model="formData" :rules="formRules" ref="editForm" @submit.native.prevent>
      <FormInput prop="name" title="巡检内容" placeholder="请输入巡检内容描述" v-model="formData.name" maxlength="120" type="textarea">
      </FormInput>
      <FormInput title="参考标准" v-model="formData.referenceStandards" maxlength="120" type="textarea"></FormInput>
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
      formData: {
        name: '',
        referenceStandards: ''
      },
      formRules: {
        name: [{ required: true, message: '请输入巡检内容名称', trigger: 'blur' }]
      },
      loading: false
    }
  },
  created() {

  },
  mounted() {

  },
  methods: {
    //调用此组件的初始化方法
    init(row) {
      this.formData = { ...this.formData, ...row }
      this.show = true
    },
    submit() {
      this.$refs.editForm.validate().then(async valid => {
        try {
          if (!valid) return false
          this.loading = true
          await ApiInspection.templateTypeContentModify(this.formData)
          this.$message.success('编辑内容成功！')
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
        name: '',
        referenceStandards: ''
      }
      this.$refs.editForm.resetFields()
    }
  },
}
</script>
<style lang='scss' scoped>
/deep/ .el-input input {
  width: 400px;

}
</style>