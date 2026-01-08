<template>
  <el-dialog :close-on-click-modal="false" :title="title" :visible.sync="show" width="580px"
    :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
    <el-form label-width="90px" :model="formData" :rules="formRules" ref="editForm" @submit.native.prevent>
      <FormInput :disabled="!isEdit" prop="typeName" title="类型名称" placeholder="请输入工程类型名称" v-model="formData.typeName"
        maxlength="30">
      </FormInput>
      <el-form-item required label="工程阶段：" v-if="!isEdit">
        <span>{{ formData.stageStr || '' }}</span>
      </el-form-item>
      <FormSelect v-else prop="stageIds" multiple title="工程阶段" v-model="formData.stageIds" maxlength="30"
        :options="stageTypeList">
      </FormSelect>
      <FormInput :disabled="!isEdit" prop="memo" title="描述" type="textarea" v-model="formData.memo" maxlength="120">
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
import { FormInput, FormSelect } from "@/components/form"
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
export default {
  name: 'AddTemDialog',
  components: { FormInput, FormSelect },
  data() {
    return {
      show: false,
      isEdit: false,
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
  computed: {
    title() {
      return this.isEdit ? '编辑类型信息' : '类型信息'
    },
  },

  methods: {
    //调用此组件的初始化方法
    async init(row) {
      this.formData = { ...this.formData, ...row }
      this.formData.stageList = this.formData.stageList || []
      this.formData.stageStr = this.formData.stageList.map(v => v.stageName).join('、')
      this.formData.stageIds = this.formData.stageList.map(v => v.stageId)
      this.show = true
      const { result } = await ApiBaseConfig.getStageTypeList()
      const stageTypeList = result || []
      stageTypeList.forEach(v => {
        v.key = v.stageId
        v.label = v.stageName
      })
      this.stageTypeList = result || []
    },
    submit() {
      this.$refs.editForm.validate().then(async valid => {
        try {
          if (!valid) return false
          this.loading = true
          const formData = { ...this.formData }
          formData.stageList && delete formData.stageList
          await ApiBaseConfig.typeModify(formData)
          this.$message.success('编辑工程类型成功！')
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
        typeName: '',
        stageIds: [],
        memo: ''
      }
      this.$refs.editForm.resetFields()
    }
  },
}
</script>
<style lang='scss' scoped></style>