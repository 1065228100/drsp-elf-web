<template>
  <div class="engineer-add-edit" v-cLoading="loading">
    <div class="form-box">
      <el-form label-width="100px" size="small" :model="dialogList" :rules="formRules" ref="engineerRef">
        <el-form-item label="姓名：" prop="name">
          <el-input :disabled="dialogInfo.isEdit" placeholder="请输入" v-model="dialogList.name" />
        </el-form-item>
        <el-form-item label="手机号：" prop="phone">
          <el-input :disabled="dialogInfo.isEdit" placeholder="请输入" v-model="dialogList.phone" />
        </el-form-item>
        <el-form-item label="所属站点：" prop="providerId">
          <provider-select v-model="dialogList.providerId" />
        </el-form-item>
        <el-form-item>
          <el-button @click="tapSubmit" type="primary">确定</el-button>
          <el-button @click="tapCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import ApiEngineer from '@/apis/engineer'
const initDialog = {
  name: '',
  phone: '',
  providerId: ''
}
import { accountValidator } from '@/utils/validators'
import ProviderSelect from '@/components/providerSelect/index'

const formRules = {
  name: [{ required: true, message: '请输入工程师姓名' }],
  phone: [{ required: true, validator: accountValidator }],
  providerId: [{ required: true, message: '请选择工程师所属站点'}]
}

export default {
  name: 'engineerAddEdit',
  components: { ProviderSelect },
  data() {
    return {
      loading: false,
      formRules,
      dialogList: { ...initDialog }
    }
  },
  props: {
    clientName: String,
    dialogInfo: {
      type: Object,
      required: true
    }
  },
  mounted() {
    this.dialogList = { ...initDialog, ...this.dialogInfo.engineerInfo }
  },
  methods: {
    tapCancel() {
      this.$emit('cancel')
    },
    tapSubmit() {
      this.$refs['engineerRef'].validate((valid) => {
        if (valid) {
          //验证通过
          let queryPromise = this.dialogInfo.isEdit ? ApiEngineer.engineerEdit : ApiEngineer.engineerAdd
          this.loading = true
          queryPromise({ ...this.dialogInfo.engineerInfo, ...this.dialogList })
            .then(() => {
              this.loading = false
              this.$message.success(this.dialogInfo.isEdit ? '编辑成功' : '添加成功')
              this.$emit('success')
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    }
  }
}
</script>

<style lang="scss">
.engineer-add-edit {
  .el-select,
  .el-input {
    width: 300px;
  }
}
</style>
