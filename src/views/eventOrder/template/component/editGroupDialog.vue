<!--
 * @Descripttion: 编辑巡检分组
 * @Author: hehua
 * @Date: 2024-06-18 15:41:23
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-25 16:18:14
-->
<template>
  <el-dialog :close-on-click-modal="false" title="编辑巡检分组" :visible.sync="show" width="580px"
    :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
    <el-form size="small" :model="formData" :rules="formRules" ref="editForm" @submit.native.prevent>
      <FormInput prop="name" title="分组名称" placeholder="请输入巡检内容分组名称" v-model="formData.name" maxlength="30"></FormInput>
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
          { required: true, message: '请输入巡检内容分组名称', trigger: 'blur' },
          { min: 2, max: 30, message: '巡检内容分组名称长度限制2~30个字符', trigger: 'blur' },
        ]
      },
      loading: false
    }
  },
  computed: {
    //模板id
    templateId() {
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
      this.$refs.editForm.validate().then(async valid => {
        try {
          if (!valid) return false
          this.loading = true
          await ApiInspection.templateGroupModify({
            ...this.formData,
            templateId: this.templateId
          })
          this.$message.success('编辑分组成功！')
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