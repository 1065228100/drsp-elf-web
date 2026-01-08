<template>
  <el-dialog :close-on-click-modal="false" title="添加工程类型" :visible.sync="show" width="580px"
    :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
    <el-form label-width="90px" :model="formData" :rules="formRules" ref="addForm" @submit.native.prevent>
      <FormInput prop="typeName" title="类型名称" placeholder="请输入工程类型名称" v-model="formData.typeName" maxlength="30" />
      <FormSelect prop="stageIds" multiple title="工程阶段" v-model="formData.stageIds" maxlength="30"
        :options="stageTypeList" />
      <FormInput prop="memo" title="描述" type="textarea" v-model="formData.memo" maxlength="120" />
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button size="small" @click="beforeClose()">取消</el-button>
      <el-button size="small" type="primary" :loading="loading" @click="submit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { FormInput, FormSelect } from "@/components/form"
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
export default {
  name: 'AddTemDialog',
  components: { FormInput, FormSelect },
  data() {
    return {
      show: false,
      formData: {
        typeName: '',
        stageIds: [],
        memo: ''
      },
      formRules: {
        typeName: [
          { required: true, message: '请输入工程类型名称', trigger: 'blur' },
          { min: 2, max: 30, message: '工程类型名称长度限制2~30个字符', trigger: 'blur' },
        ],
        stageIds: [{ required: true, message: '请选择工程阶段', trigger: 'blur' }]
      },
      loading: false,
      stageTypeList: [],//工程阶段长列表
    }
  },
  created() {
    this.getStageTypeList()
  },
  methods: {
    async getStageTypeList() {
      const { result } = await ApiBaseConfig.getStageTypeList()
      const stageTypeList = result || []
      stageTypeList.forEach(v => {
        v.key = v.stageId
        v.label = v.stageName
      })
      this.stageTypeList = result || []
    },
    submit() {
      this.$refs.addForm.validate().then(async valid => {
        try {
          if (!valid) return false
          this.loading = true
          await ApiBaseConfig.typeCreate(this.formData)
          this.$message.success('添加工程类型成功！')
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
        typeName: '',
        stageIds: [],
        memo: ''
      }
      this.$refs.addForm.resetFields()
    }
  },
}
</script>
<style lang='scss' scoped></style>