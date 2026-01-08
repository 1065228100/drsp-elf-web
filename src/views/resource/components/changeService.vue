<template>
  <div class="share-client-component" v-c-loading="loading" style="height: calc(100vh - 200px)">
    <el-row style="height: 100%">
      <el-col :span="12" style="border-right: 1px solid #ccc; height: 100%; overflow-y: auto">
        <p class="change-title" style="padding-left: 8px">选择机构</p>
        <div class="tree-list">
          <el-tree
            :data="orgStations"
            show-checkbox
            node-key="id"
            ref="orgStationRef"
            :expand-on-click-node="true"
            :props="{ label: 'name', disabled: disableNode }"
            default-expand-all
            :check-strictly="true"
            @check="checkChange"
          >
            <span class="custom-tree-node" slot-scope="{ node, data }">
              <span :class="{ disabledSpan: data.disable }">{{ node.label }}</span>
            </span>
          </el-tree>
        </div>
      </el-col>
      <el-col :span="12">
        <p class="change-title" style="padding-left: 42px">切换站点</p>
        <el-form label-width="120px" ref="shareClientForm" :rules="formRules" :model="formData" size="small">
          <el-form-item label="已选机构：" prop="customerIds">
            <template v-if="formData.customerIds.length">
              <el-tag v-for="(item, index) in formData.customerIds" :key="index" style="margin: 0 10px 4px 0">
                {{ item.name }}
              </el-tag>
            </template>
            <span style="color: #ccc" v-else>暂未选择机构</span>
          </el-form-item>
          <el-form-item label="所属服务站点：" prop="providerId">
            <provider-select
              ref="providerSelect"
              class="provider-select"
              v-model="formData.providerId"
              @change="changeProvider"
            />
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
import ProviderSelect from '@/components/providerSelect/index'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/index'
import ApiCustomer from '@/apis/customer'
const tableRules = [
  { label: '选择', prop: 'check', slot: true },
  { label: '客户名', prop: 'name', width: 120 },
  { label: '客户code', prop: 'code', width: 120 },
  { label: '来源', prop: 'source', render: (val) => (val === 'provider' ? '自建' : '银行') }
]
const formRules = {
  providerId: { required: true, message: '请选择接收站点', trigger: 'change' },
  supervisorId: [{ required: true, message: '请选择站点负责人' }],
  customerIds: {
    required: true,
    trigger: 'change',
    validator: (rule, value, callback) => {
      value && value.length ? callback() : callback(new Error('请选择机构'))
    }
  }
}

export default {
  name: 'shareClient',
  components: { Pagination, ElfTable, ProviderSelect },
  props: {
    providerName: String,
    providerId: String,
    rowInfo: { type: Object, default: () => ({}) },
    isBank: Boolean
  },
  data() {
    return {
      formRules,
      rechargeList: [],
      tableRules,
      formData: { providerId: '', customerIds: [], supervisorId: '' },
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
  created() {
    this.initLeftTreeData()
  },
  methods: {
    // 客户树选择事件 --2024-05-10更换逻辑
    checkChange(data, checked) {
      const myOrg = this.formData.customerIds.map((v) => v.id)
      const Index = myOrg.indexOf(data.id)
      if (Index !== -1) {
        this.formData.customerIds.splice(Index, 1)
      } else {
        this.checkedKeys(data, checked)
      }
      setTimeout(() => {
        console.log('this.formData.customerIds', this.formData.customerIds)
      }, 1000)
    },
    // 客户树选择递归事件 --2024-05-10更换逻辑
    checkedKeys(data, checked) {
      const myOrg = this.formData.customerIds.map((v) => v.id)
      const Index = myOrg.indexOf(data.id)
      if (Index == -1) {
        this.formData.customerIds.push({ ...data })
        this.$refs.orgStationRef.setChecked(data.id, checked)
      }
      if (data.children && data.children.length) {
        data.children.forEach((v) => {
          this.checkedKeys(v, checked)
        })
      }
    },
    disableNode(data, node) {
      return data.disable
    },
    initLeftTreeData() {
      this.orgStations = []
      this.formData = { providerId: '', customerIds: [], supervisorId: '' }
      setTimeout(() => {
        this.$refs['shareClientForm'].resetFields()
        ApiCustomer.customerExtTree({ includeChildAll: true, source: this.isBank ? 'bank' : 'provider' })
          .then((res) => {
            this.orgStations = res.result
            const checkedList = this.flatten(res.result)
            checkedList.forEach((v) => (v.checked = false))
            this.checkedList = checkedList
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      })
    },
    //扁平化
    flatten(tree) {
      let node,
        list = [...tree],
        nodes = []
      while ((node = list.shift())) {
        nodes.push(node)
        node.children && list.unshift(...node.children)
      }
      return nodes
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
    tapSubmit() {
      this.$refs['shareClientForm'].validate((valid) => {
        if (valid) {
          const params = { ...this.formData }
          params.customerIds = params.customerIds.map((v) => v.id)
          ApiCustomer.providerRelation(params)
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
    }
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

.change-title {
  font-size: 14px;
  font-weight: bold;
  padding-bottom: 10px;
}

.share-client-component .el-input,
.share-client-component .provider-select {
  width: 200px;
}
</style>
