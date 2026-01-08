<!--
 * @Descripttion: 添加巡检分项
 * @Author: hehua
 * @Date: 2024-06-18 15:32:27
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-25 15:59:16
-->
<template>
  <el-dialog :close-on-click-modal="false" title="添加巡检分项" :visible.sync="show" width="580px"
    :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
    <el-form size="small" :model="formData" :rules="formRules" ref="addForm" @submit.native.prevent inline>
      <FormInput prop="name" title="分项名称" placeholder="请输入巡检内容分项名称" v-model="formData.name" maxlength="30"></FormInput>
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
        name: ''
      },
      formRules: {
        name: [
          { required: true, message: '请输入巡检内容分项名称', trigger: 'blur' },
          { min: 2, max: 30, message: '巡检内容分项名称长度限制2~30个字符', trigger: 'blur' },
        ]
      },
      loading: false
    }
  },
  computed: {
    templateId() {//模板id
      return this.$route.query.id
    },
  },
  methods: {
    //调用此组件的初始化方法
    init(row) {
      this.formData = { ...this.formData, ...row }
      this.show = true
    },
    submit() {
      this.$refs.addForm.validate().then(async valid => {
        try {
          if (!valid) return false
          this.loading = true
          await ApiInspection.templateTypeCreate({
            ...this.formData,
            templateId: this.templateId
          })
          this.$message.success('添加分项成功！')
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
</style>