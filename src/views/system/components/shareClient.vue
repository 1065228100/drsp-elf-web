<template>
  <div class="share-client-component" v-c-loading="loading" style="height: calc(100vh - 200px)">
    <el-row style="height: 100%">
      <el-col :span="12" style="border-right: 1px solid #ccc;height: 100%;overflow-y: auto">
        <div class="tree-list">
          <el-tree :data="orgStations" show-checkbox node-key="id" ref="orgStationRef" :expand-on-click-node="true"
            :props="{ label: 'name', disabled: disableNode }" default-expand-all :check-strictly="true"
            @check="checkChange">
            <span class="custom-tree-node" slot-scope="{ node, data }">
              <span :class='{ disabledSpan: data.disable }'>{{ node.label }}</span>
            </span>
          </el-tree>
        </div>
      </el-col>
      <el-col :span="12">
        <el-form label-width="120px" ref="shareClientForm" :rules="formRules" :model="formData">
          <el-form-item label="分发站点：">
            <el-input disabled :value="providerName" />
          </el-form-item>
          <el-form-item label="接收站点：" prop="providerId">
            <provider-select ref="providerSelect" class="provider-select" v-model="formData.providerId"
              @change="changeProvider" />
          </el-form-item>
          <el-form-item label="站点负责人：">
            <el-input v-model="formData.ownerUserName" placeholder="站点负责人" disabled />
            <!-- <el-select style="width: 300px" v-model="formData.supervisorId">
              <el-option
                v-for="(item, index) in rechargeList"
                :key="index"
                :label="item.name"
                :value="item.userNo"
              />
            </el-select> -->
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="tapSubmit">确定</el-button>
            <el-button @click="$emit('cancel')">取消</el-button>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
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
    rowInfo: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      formRules,
      rechargeList: [],
      tableRules,
      formData: { providerId: '', selectClients: [], supervisorId: '' },
      loading: false,
      listQuery: { pageNo: 1, pageSize: 5 },
      orgStations: []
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
    customerIds() {
      return this.formData.selectClients.map((item) => item.id)
    },
    keyId() {
      return this.$route.query.nodeId
    }
  },
  methods: {
    checkChange(data, node) {
      let checked = node.checkedKeys.includes(data.id)
      this.ckeckedKeys(data, checked)
    },
    // 客户树选择递归事件 --2024-05-10更换逻辑
    ckeckedKeys(data, checked) {
      const myOrg = this.$refs.orgStationRef.getCheckedKeys()
      const Index = myOrg.indexOf(data.id)
      if (Index == -1) {
        this.$refs.orgStationRef.setChecked(data.id, checked)
      }
      if (data.children && data.children.length) {
        data.children.forEach(v => {
          !v.disabled && this.ckeckedKeys(v, checked)
        })
      }
    },
    disableNode(data, node) {
      return data.disable
    },
    initLeftTreeData(type, obj) {
      if (type == 0) {
        this.orgStations = []
        this.formData = { providerId: '', selectClients: [], supervisorId: '' }
        this.$refs['shareClientForm'].resetFields()
        ApiCustomer.customerExtTree({ providerId: obj.id })
          .then((res) => {
            this.orgStations = res.result
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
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
          let customerIds = this.$refs.orgStationRef.getCheckedKeys()
          ApiCustomer.providerRelation({
            providerId: this.formData.providerId,
            customerIds: customerIds,
            supervisorId: this.formData.supervisorId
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
    nodeClick(node) { }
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
