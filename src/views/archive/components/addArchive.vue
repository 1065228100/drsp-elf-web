<template>
  <div class="add-archive-component">
    <el-form size="small" label-width="100px" ref="archiveRef" :model="formData" :rules="formRules">
      <el-form-item label="服务商">
        {{ providerName }}
      </el-form-item>
      <el-form-item label="客户" prop="">
        <!--        <el-cascader-->
        <!--          class="cascader"-->
        <!--          ref="orgClientRef"-->
        <!--          v-model="selectClient"-->
        <!--          @change="changeClient"-->
        <!--          :options="clientTree"-->
        <!--          :props="{ checkStrictly: true, label: 'name', value: 'id' }"-->
        <!--        />-->
        <el-select v-model="formData.orgId" placeholder="选择绑定银行客户">
          <el-option v-for="item in clientTree" :key="item.id" :value="item.id" :label="item.name" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submitBind">确定</el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import ApiExternal from '@/apis/external'

const formRules = {
  orgId: { required: true, message: '请选择客户' }
}

export default {
  name: 'addArchive',
  props: {
    providerId: String,
    providerName: String
  },
  data() {
    return {
      formRules,
      selectClient: [],
      clientTree: [],
      formData: {
        orgId: ''
      }
    }
  },
  mounted() {
    this.queryClientList()
  },
  methods: {
    // changeClient(list) {
    //   this.formData.orgId = list ? list[list.length - 1] : ''
    //   this.$refs['orgClientRef'].toggleDropDownVisible()
    // },
    submitBind() {
      this.$refs['archiveRef'].validate((valid) => {
        if (valid) {
          this.loading = true
          ApiExternal.providerArchive({ ...this.formData, providerId: this.providerId })
            .then(() => {
              this.loading = false
              this.$message.success('申请备案成功')
              this.$emit('success')
              this.$refs['archiveRef'].resetFields()
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    queryClientList() {
      this.loading = true
      ApiExternal.bankClientTree({ providerId: this.providerId })
        .then((res) => {
          this.loading = false
          this.clientTree = res.result || []
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style scoped lang="scss">
.cascader {
  width: 400px;
}
</style>
