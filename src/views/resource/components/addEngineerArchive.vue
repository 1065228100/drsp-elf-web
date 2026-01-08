<template>
  <div class="add-engineer-archive-component" v-cLoading="loading">
    <el-form size="small" ref="archiveRef" label-width="100px" :model="formData" :rules="formRules">
      <el-form-item label="服务商">
        <el-input disabled :value="providerName" />
      </el-form-item>
      <el-form-item label="工程师">
        <el-input disabled :value="engineerName" />
      </el-form-item>
      <el-form-item label="客户" prop="customerIds">
        <el-select v-model="formData.customerIds" multiple>
          <el-option v-for="(item, index) in clientList" :key="index" :value="item.id" :label="item.name" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="submitArchive" type="primary">确定</el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import ApiExternal from '@/apis/external'

const formRules = {
  customerIds: {
    required: true,
    validator: (rule, value, callback) => {
      value && value.length ? callback() : callback(new Error('请选择需要备案的客户'))
    }
  }
}

export default {
  name: 'addEngineerArchive',
  props: {
    providerId: String,
    providerName: String,
    engineerId: String,
    engineerName: String
  },
  data() {
    return {
      formRules,
      loading: false,
      clientList: [],
      formData: {
        customerIds: [] //客户id
      }
    }
  },
  mounted() {
    this.queryOrgList()
  },
  methods: {
    queryOrgList() {
      this.loading = true
      //查询审核通过的 其他的不管
      ApiExternal.customerList({ providerId: this.providerId, source: 'bank' })
        .then((res) => {
          this.loading = false
          this.clientList = res.result || []
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    submitArchive() {
      this.$refs['archiveRef'].validate((valid) => {
        if (valid) {
          this.loading = true
          ApiExternal.engineerArchive({ ...this.formData, providerId: this.providerId, engineerId: this.engineerId })
            .then(() => {
              this.loading = false
              this.$message.success('备案完成')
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

<style scoped lang="scss">
.add-engineer-archive-component {
  .el-input,
  .el-select {
    width: 300px;
  }
}
</style>
