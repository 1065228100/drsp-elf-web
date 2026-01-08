<template>
  <div class="engineer-approve-component" v-cLoading="loading">

    <div class="client-list">
      <elf-table class="page-table client-table" :data="currentList" align="left" table-size="small"
        :column-rules="tableRules" row-key="orgId" :tree-props="{ children: 'children', key: 'orgId' }" bold-head>
        <template slot="check" slot-scope="{ row }">
          <el-checkbox @input="selectClient(row)" :disabled="['READY_APPROVE', 'PASS'].includes(row.status)"
            :value="selectClientIds.includes(row.orgId)" />
          <span class="mark" :style="{ color: statusConfig[row.status] ? statusConfig[row.status].labelColor : '' }">
            {{ statusConfig[row.status] ? statusConfig[row.status].label : '未备案' }}
          </span>
        </template>
      </elf-table>
    </div>
    <pagination :total="clientList.length" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize" />
    <el-form ref="approveForm" size="small" label-width="90px" :model="{}">
      <!-- <el-form-item label="工程师：">
        <el-input disabled :value="engineerName" />
      </el-form-item> -->
      <el-form-item label="已选客户：" prop="client" :rules="clientRule">
        <template v-if="selectList.length">
          <el-tag style="margin:0 10px 4px 0;" type="success" v-for="(item, index) in selectList" :key="item.orgId"
            size="small" closable @close="closeSelect(index)">
            {{ item.orgName }}
          </el-tag>
        </template>
        <span v-else style="color: #ccc;">暂未选择</span>
      </el-form-item>
    </el-form>
    <div class="submit-line fec">
      <el-button size="small" @click="tapCancel">取消</el-button>
      <el-button type="primary" size="small" @click="tapSubmit">确定</el-button>
    </div>
  </div>
</template>

<script>
import ElfTable from '@/components/elfTable/index'
import ApiProvider from '@/apis/provider'
import Pagination from '@/components/pagination/index'
const tableRules = [
  { label: '选择', prop: 'check', slot: true, width: 150 },
  { label: '网点名称', prop: 'orgName' },
  { label: '负责人', prop: 'contactPerson', width: 100 },
  { label: '手机号', prop: 'contactTel', width: 100 },
  { label: '详细地址', prop: 'address', render: (val) => val ? val.replace(/\$/g, '') : '' }
]
const statusConfig = {
  'READY_APPROVE': { label: '待审核', labelColor: '#e6a23c' },
  'PASS': { label: '审核通过', labelColor: '#67c23a' },
  'REJECT': { label: '审核拒绝', labelColor: '#f56c6c' },
  'DEFAULT': { label: '未备案', labelColor: '#666666' },
}
export default {
  name: 'engineerApprove',
  components: { Pagination, ElfTable },
  props: {
    userNo: { type: String, required: true },
    providerId: { type: String, required: true },
    engineerName: String,
    approveList: { type: Array, default: () => [] },
    ableClientList: { type: Array, default: () => [] }
  },
  data() {
    return {
      statusConfig,
      tableRules,
      loading: false,
      listQuery: { pageNo: 1, pageSize: 5 },
      selectList: [],
      clientRule: {
        required: true,
        validator: (rule, value, callback) => {
          this.selectList && this.selectList.length ? callback() : callback(new Error('请选择需要备案客户'))
        }
      }
    }
  },
  computed: {
    approveMap() {
      const map = new Map()
      this.approveList.forEach((item) => {
        if (item.customer && item.customer.id && item.status != null) {
          map.set(item.customer.id, item.status)
        }
      })
      return map
    },
    selectClientIds() {
      return this.selectList.map((item) => item.orgId)
    },
    clientList() {
      const list = []
      this.ableClientList.forEach((client) => {
        list.push({ ...client })
      })
      return list
    },
    currentList() {
      const list = this.clientList
      const start = (this.listQuery.pageNo - 1) * this.listQuery.pageSize
      return list.slice(start, start + this.listQuery.pageSize)
    }
  },
  methods: {
    selectClient(row) {
      const findIndex = this.selectClientIds.indexOf(row.orgId)
      if (findIndex !== -1) {
        this.selectList.splice(findIndex, 1)
      } else {
        this.pushSelectClient(row)
        this.$refs['approveForm'].clearValidate('client')
      }
    },
    pushSelectClient(row) {
      const Index = this.selectClientIds.indexOf(row.orgId)
      const pushStatus = !['READY_APPROVE', 'PASS'].includes(row.status)
      const hasRow = Index == -1
      pushStatus && hasRow && this.selectList.push({ ...row })
      if (row.children && row.children.length) {
        row.children.forEach(item => {
          this.pushSelectClient(item)
        })
      }
      this.$refs['approveForm'].clearValidate('client')
    },
    closeSelect(index) {
      this.selectList.splice(index, 1)
    },
    tapSubmit() {
      this.$refs['approveForm'].validate((valid) => {
        if (this.ableClientList.length <= 0) return false
        if (!valid) return false
        this.loading = true
        console.log(this.selectList);
        const customers = []
        this.selectList.forEach(v => {
          customers.push({ customerTenantId: v.customerProviderTenantId, orgId: v.orgId })
        })
        ApiProvider.employeeApply({
          customers,
          userId: this.userNo,
        })
          .then(() => {
            this.loading = false
            this.selectList = []
            this.$message.success('备案成功, 请等待审核')
            this.$emit('success')
          })
          .catch((err) => {
            this.loading = false
            this.selectList = []
            err.errMsg && this.$message.error(err.errMsg)
          })
      })
    },
    tapCancel() {
      this.selectList = []
      this.$emit('cancel')
    }
  }
}
</script>

<style scoped lang="scss">
.engineer-approve-component {
  .el-input {
    width: 300px;
  }

  .submit-line {
    padding-left: 80px;
  }

  .client-list {
    max-height: 55vh;
    overflow-y: auto;
    margin-bottom: 20px;
  }
}
</style>
