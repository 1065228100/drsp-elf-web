<template>
  <div class="share-client-component" v-c-loading="loading">
    <el-form label-width="120px" ref="shareClientForm" :rules="formRules" :model="formData" size="small">
      <el-form-item prop="name" label="选择网点：" v-if="type === 'externalBranches'">
        <el-input v-model="formData.name" placeholder="请输入网点" disabled />
      </el-form-item>
      <el-form-item label="所属服务站点：" prop="providerId">
        <provider-select
          class="provider-select"
          v-model="formData.providerId"
          @change="changeProvider"
          ref="providerSelect"
        />
      </el-form-item>
      <el-form-item label="站点负责人：">
        <el-input v-model="formData.ownerUserName" placeholder="请输入站点负责人" disabled />
        <!-- <el-select style="width: 300px" v-model="formData.supervisorId">
          <el-option
            v-for="(item, index) in rechargeList"
            :key="index"
            :label="item.name"
            :value="item.userNo"
          />
        </el-select>-->
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="tapSubmit">确定</el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import ProviderSelect from '../../../components/providerSelect/index'
import ElfTable from '../../../components/elfTable/index'
import Pagination from '../../../components/pagination/index'
import ApiCustomer from './../../../apis/customer'

const tableRules = [
  { label: '选择', prop: 'check', slot: true },
  { label: '客户名', prop: 'name', width: 120 },
  { label: '客户code', prop: 'code', width: 120 },
  { label: '来源', prop: 'source', render: (val) => (val === 'provider' ? '自建' : '银行') }
]

const formRules = {
  name: { required: true, message: '请输入网点', trigger: 'change' },
  providerId: { required: true, message: '请选择接收站点', trigger: 'change' },
  supervisorId: [{ required: true, message: '请选择站点负责人' }],
  selectClients: {
    required: true,
    trigger: 'change',
    validator: (rule, value, callback) => {
      value && value.length ? callback() : callback(new Error('请选择需要分发客户'))
    }
  }
}

export default {
  name: 'shareClient',
  components: { Pagination, ElfTable, ProviderSelect },
  props: {
    providerName: String,
    providerId: String,
    type: String, //规定该组件的来源
    rowInfo: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      formRules,
      rechargeList: [],
      tableRules,
      formData: { name: '', providerId: '', selectClients: [], supervisorId: '' },
      loading: false,
      listQuery: { pageNo: 1, pageSize: 5 },
      orgStations: [],
      customerIds: []
    }
  },
  watch: {
    providerId() {
      this.$refs['shareClientForm'].resetFields()
    }
  },
  computed: {
    customerList() {
      const row = this.rowInfo || {}
      return row.customerList || []
    },
    currentList() {
      const list = this.customerList
      const start = (this.listQuery.pageNo - 1) * this.listQuery.pageSize
      return list.slice(start, start + this.listQuery.pageSize)
    },
    keyId() {
      return this.$route.query.nodeId
    }
  },
  methods: {
    checkChange(data, checked) {
      this.ckeckedKeys(data, checked)
    },
    ckeckedKeys(data, checked) {
      if (data.children && data.children.length > 0) {
        for (let i = 0; i < data.children.length; i++) {
          if (!data.children[i].disable) {
            this.$refs.orgStationRef.setChecked(data.children[i].id, checked)
          }
          if (data.children[i].children && data.children[i].children.length > 0) {
            this.ckeckedKeys(data.children[i], checked)
          }
        }
      }
    },
    disableNode(data, node) {
      return data.disable
    },
    initLeftTreeData(type, obj) {
      this.orgStations = []
      this.formData = { name: obj.name, providerId: '', selectClients: [], supervisorId: '' }
      this.$refs['shareClientForm'].resetFields()
      this.customerIds = [obj.id]
      ApiCustomer.customerExtTree({ providerId: obj.id })
        .then((res) => {
          this.orgStations = res.result
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    changeProvider(id) {
      let node = this.$refs.providerSelect.$refs.cascader.getCheckedNodes()
      if (node && node.length > 0 && id) {
        this.formData.ownerUserName = node[0].data.adminName
        this.formData.ownerUserTel = node[0].data.adminContactTel
      } else {
        this.formData.ownerUserName = ''
        this.formData.ownerUserTel = ''
      }
    },
    queryRechargeList(clientId) {
      ApiCustomer.queryEmployeesByClientId({ id: clientId })
        .then((res) => {
          this.rechargeList = res.result
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    changeCheck(row) {
      const findIndex = this.customerIds.indexOf(row.id)
      if (findIndex === -1) {
        this.formData.selectClients.push(row)
        this.$refs['shareClientForm'].clearValidate('selectClients')
      } else {
        this.formData.selectClients.splice(findIndex, 1)
      }
    },
    closeSelect(index) {
      this.formData.selectClients.splice(index, 1)
    },
    tapSubmit() {
      this.$refs['shareClientForm'].validate((valid) => {
        if (valid) {
          let customerIds = this.customerIds
          ApiCustomer.providerRelation({
            providerId: this.formData.providerId,
            customerIds: customerIds,
            ownerUserName: this.formData.ownerUserName
          })
            .then(() => {
              this.loading = false
              this.$message.success('操作成功')
              this.$refs['shareClientForm'].resetFields()
              this.$emit('success')
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    nodeClick(node) {}
  }
}
</script>

<style scoped lang="scss">
.share-client-component {
  .el-input,
  .provider-select {
    width: 300px;
  }
}

.table-back {
  padding: 0 20px;
}

.disabledSpan {
  color: #ccc;
}
</style>
