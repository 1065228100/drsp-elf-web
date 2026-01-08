<template>
  <div class="share-client-component" v-c-loading="loading" style="height: calc(100vh - 400px)">
    <el-row style="height: 100%">
      <el-col :span="8" style="border-right: 1px solid #ccc;height: 100%;overflow-y: auto">
        <div class="ordertab">
          <div class="dialogTitle">关联字段模块</div>
          <div class="ordertab-item" :class="{ 'ordertab-item-title-active': item.moduleType == orderType }"
            v-for="item in moduleConfigs" :key="item.moduleType" @click="changeTab(item.moduleType)">
            <div class="ordertab-item-title">{{ item.moduleTypeDesc }}信息</div>
          </div>
        </div>
      </el-col>
      <el-col :span="16">
        <div class="tree-list">
          <div class="dialogTitle">服务站</div>
          <el-tree :data="orgStations" show-checkbox node-key="id" ref="orgStationRef" :expand-on-click-node="true"
            :props="{ label: 'name', disabled: disableNode }" default-expand-all :check-strictly="true"
            @check="checkChange">
            <span class="custom-tree-node" slot-scope="{ node, data }">
              <span :class="{ disabledSpan: data.disable }">{{ node.label }}</span>
            </span>
          </el-tree>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import ProviderSelect from '../../../components/providerSelect/index'
import ElfTable from '../../../components/elfTable/index'
import Pagination from '../../../components/pagination/index'
import ApiCustomer from './../../../apis/customer'
import ApiProvider from '@/apis/provider'

export default {
  name: 'shareClient',
  components: { Pagination, ElfTable, ProviderSelect },
  props: {
    providerId: String,
    rowInfo: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      rechargeList: [],
      loading: false,
      orgStations: [],
      orderType: '',
      moduleConfigs: []
    }
  },
  watch: {},
  computed: {
    customerIds() {
      return this.formData.selectClients.map((item) => item.id)
    }
  },
  methods: {
    getSelectProviderIds() {
      let data = this.moduleConfigs.find((x) => {
        return x.moduleType == this.orderType
      })
      return data.providerIds
    },
    setSelectProviderIds(checkedKeys) {
      let data = this.moduleConfigs.find((x) => {
        return x.moduleType == this.orderType
      })
      data.providerIds = checkedKeys
    },
    checkChange(data, node, val1, val2) {
      let checked = node.checkedKeys.includes(data.id)
      this.ckeckedKeys(data, checked)
      let checkedIds = this.$refs.orgStationRef.getCheckedKeys()
      this.setSelectProviderIds(checkedIds)
    },
    //切换tab
    changeTab(key) {
      if (this.orderType === key) return
      this.orderType = key
      let checkedIds = this.getSelectProviderIds()
      this.$refs.orgStationRef.setCheckedKeys(checkedIds)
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
    async initLeftTreeData() {
      this.orgStations = []
      this.orderType = 'EQUIPMENT'
      let res = await ApiProvider.providerTree()
      this.orgStations = res.result || []
      const setOrgData = (list) => {
        list.forEach((item) => {
          if (item.children && item.children.length) {
            setOrgData(item.children)
          } else {
            delete item.children
          }
        })
      }
      setOrgData(this.orgStations)
      let connectRes = await ApiProvider.providerConfigModuleInfo()
      this.moduleConfigs = connectRes.result
      if (!this.moduleConfigs || this.moduleConfigs.length == 0) {
        return
      }
      this.orderType = this.moduleConfigs[0].moduleType
      let checkedKeys = this.moduleConfigs[0].providerIds
      this.setSelectProviderIds(checkedKeys)
      this.checkedKeys = checkedKeys
      this.$refs.orgStationRef.setCheckedKeys(checkedKeys)
    },
    changeProvider(id) {
      this.formData.supervisorId = ''
      id && this.queryRechargeList(id)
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

.dialogTitle {
  font-size: 16px;
  font-family: PingFangSC-Medium;
  margin-bottom: 16px;
}

.ordertab-item-title {
  width: 100%;
  height: 40px;
  line-height: 40px;
  text-align: right;
  box-sizing: border-box;
  padding-right: 50px;
  color: #606266;
  cursor: pointer;
}

.ordertab-item-title-active {
  background-color: #f1f5ff;
  color: #1e98d7;
}

.tree-list {
  padding-left: 24px;
}
</style>
