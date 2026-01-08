<template>
  <div class="engineer-approve-component" v-cLoading="loading">
    <el-form ref="approveForm" size="small" label-width="90px" :model="{}">
      <el-form-item label="工程师:">
        <el-input disabled :value="engineerName" />
      </el-form-item>
      <el-form-item label="已选客户:" prop="client" :rules="clientRule">
        <template v-for="(item, index) in selectList">
          <el-tag type="success" :key="item.id" size="small" closable @close="closeSelect(index)">{{
            item.name
          }}</el-tag>
        </template>
      </el-form-item>
    </el-form>
    <div class="client-list">
      <elf-table
        class="client-table"
        :data="currentList"
        align="left"
        table-size="small"
        :column-rules="tableRules"
        row-key="id"
        :tree-props="{children: 'children'}">
        bold-head
      >
        <template slot="check" slot-scope="{ row }">
          <el-checkbox @input="selectClient(row)" :disabled="row.status === 0 || row.status === 1" :value="selectClientIds.includes(row.id)" />
          <span class="mark"  :style="{ color: auditLabel[row.status] ? auditLabel[row.status].labelColor : '' }">{{ auditLabel[row.status] ? auditLabel[row.status].label : '未备案' }}</span>
        </template>
      </elf-table>
      <pagination :total="clientList.length" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize" />
    </div>
    <div class="submit-line">
      <el-button type="primary" size="small" @click="tapSubmit">确定</el-button>
      <el-button size="small" @click="$emit('cancel')">取消</el-button>
    </div>
  </div>
</template>

<script>
import ElfTable from '../../../components/elfTable/index'
import ApiExternal from './../../../apis/external'
import Pagination from '../../../components/pagination/index'
const tableRules = [
  { label: '选择客户', prop: 'check', slot: true},
  { label: '客户名称', prop: 'name' },
  { label: '客户code', prop: 'code' },
  { label: '联系人', prop: 'contact' },
  { label: '联系电话', prop: 'contactTel' }
]
const auditLabel = {
  '0': {label: '审核中', labelColor: '#409EFF'},
  '1': {label: '审核通过', labelColor: '#4AB7BD'},
  '2': {label: '审核拒绝', labelColor: '#F56C6C'}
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
      auditLabel,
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
      return this.selectList.map((item) => item.id)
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
      const findIndex = this.selectClientIds.indexOf(row.id)
      findIndex !== -1 ? this.selectList.splice(findIndex, 1) : this.selectList.push({ ...row })
      findIndex === -1 && this.$refs['approveForm'].clearValidate('client')
    },
    closeSelect(index) {
      this.selectList.splice(index, 1)
    },
    tapSubmit() {
      this.$refs['approveForm'].validate((valid) => {
        if (valid) {
          this.loading = true
          ApiExternal.engineerArchive({
            customerIds: this.selectClientIds,
            engineerId: this.userNo,
            providerId: this.providerId
          })
            .then(() => {
              this.loading = false
              this.selectList = []
              this.$message.success('备案成功, 请等待审核')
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
.engineer-approve-component {
  .el-input {
    width: 300px;
  }
  .submit-line {
    padding-left: 80px;
  }
  .client-list {
    margin-bottom: 20px;
    .client-table {
      padding-left: 80px;
    }
  }
}
</style>
