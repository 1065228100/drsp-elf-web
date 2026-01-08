<template>
  <el-dialog :close-on-click-modal="false" :title="title" :visible.sync="show" width="580px"
    :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
    <el-form label-width="90px" :model="formData" :rules="formRules" ref="editForm" @submit.native.prevent>
      <FormInput :disabled="!isEdit" prop="taskTypeName" title="事项名称" placeholder="请输入工程事项名称"
        v-model="formData.taskTypeName" maxlength="30">
      </FormInput>
      <FormInput :disabled="!isEdit" prop="memo" title="描述" type="textarea" placeholder="请输入描述" v-model="formData.memo"
        maxlength="120">
      </FormInput>
    </el-form>
    <span slot="footer" class="dialog-footer" v-if="isEdit">
      <el-button size="small" @click="beforeClose()">取消</el-button>
      <el-button size="small" type="primary" :loading="loading" @click="submit()">确定</el-button>
    </span>
    <span slot="footer" class="dialog-footer" v-hasPermission="'edit'" v-else>
      <el-button size="small" type="primary" @click="isEdit = !isEdit">编辑</el-button>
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
      isEdit: false,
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
  computed: {
    title() {
      return this.isEdit ? '编辑事项信息' : '事项信息'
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
          await ApiBaseConfig.matterTypeModify(this.formData)
          this.$message.success('编辑工程事项成功！')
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
      this.isEdit = false
      this.formData = {
        taskTypeName: '',
        memo: ''
      }
      this.$refs.editForm.resetFields()
    }
  },
}
</script>
<style lang='scss' scoped></style>