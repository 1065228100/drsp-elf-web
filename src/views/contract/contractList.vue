<template>
  <div class="app-container main-page">
    <div class="filter-line-container">
      <el-form class="filter-line-form" size="small">
        <el-form-item>
          <el-select v-model="listQuery.typeId" clearable placeholder="请选择合同类型">
            <el-option v-for="(item, index) in contractTypes" :key="index" :label="item.value" :value="item.code" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-date-picker
            v-model="listQuery.createTime"
            type="daterange"
            range-separator="至"
            start-placeholder="添加开始日期"
            end-placeholder="添加结束日期"
          />
        </el-form-item>
        <el-form-item>
          <el-input v-model="listQuery.contractName" placeholder="请输入合同名称" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="listQuery.contractNo" placeholder="请输入合同编号" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="listQuery.outsourceName" placeholder="请输入外包商" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="tapSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="add-contract-line">
      <el-button type="primary" @click="tapAddContract" size="small">添加合同</el-button>
    </div>
    <div class="table-box">
      <elf-table :data="list" :column-rules="tableRules" align="left" bold-head :loading="tableLoading">
        <template slot="orderName" slot-scope="scope">
          <el-button v-if="scope.cell" type="text" @click="tapProjectDetail(scope.row)">{{ scope.cell }}</el-button>
          <span v-else>——</span>
        </template>
        <template slot="outsourcerName" slot-scope="scope">
          <el-button type="text" @click="tapOutsourceDetail(scope.row)">{{ scope.cell }}</el-button>
        </template>
        <template slot="operation" slot-scope="scope">
          <el-button type="text" size="small" @click="tapLinkDetail(scope.row)">查看</el-button>
        </template>
      </elf-table>
      <pagination :total="total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize" @pageChange="queryList" />
    </div>
  </div>
</template>

<script>
import { DictTypeList } from '../../config/enums'
import Utils from '@/utils'
import ApiContract from '@/apis/contract'
import ApiFoundation from '@/apis/foundation'
import ElfTable from '../../components/elfTable/index'
import Pagination from '../../components/pagination/index'
import { OutsourceTypes } from '../../config/enums'

const tableRules = [
  { label: '合同名称', prop: 'name' }, //t合同名称
  { label: '合同编号', prop: 'contractNo' }, //
  {
    label: '合同类型',
    prop: 'type'
  },
  { label: '合同金额', prop: 'contractAmount', render: (val) => `￥${val / 10000}万` },
  { label: '关联项目', prop: 'orderName', slot: true },
  { label: '添加时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  { label: '到期时间', prop: 'expirationDate', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD') },
  { label: '外包商', prop: 'outsourcerName', slot: true },
  { label: '操作', prop: 'operation', slot: true, fixed: 'right' }
]

export default {
  name: 'contractList',
  components: { Pagination, ElfTable },
  data() {
    return {
      contractTypes: [],
      tableRules,
      total: 0,
      tableLoading: false,
      list: [],
      listQuery: {
        typeId: '',
        createTime: '',
        contractName: '',
        contractNo: '',
        outsourceName: '',
        pageNo: 1,
        pageSize: 10
      }
    }
  },
  mounted() {
    this.queryList()
    this.queryDict()
  },
  methods: {
    queryList() {
      this.tableLoading = true
      let params = { ...this.listQuery }
      if (params.createTime && params.createTime.length) {
        params.signingBeginDate = params.createTime[0]
        params.signingEndDate = params.createTime[1]
      }
      ApiContract.contractList(params)
        .then((res) => {
          this.tableLoading = false
          this.list = res.result
          this.total = res.total
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    queryDict() {
      ApiFoundation.dictListType({ type: DictTypeList.ContractType })
        .then((res) => {
          this.contractTypes = res.result
        })
        .catch((err) => {
          err.errMsg && this.$message(err.errMsg)
        })
    },
    tapOutsourceDetail(row) {
      if (OutsourceTypes.personnel.val === row.outsourcerType) {
        this.$perHistory.push({
          key: this.$pathKeys.PersonnelOutsourceDetail,
          query: { outsourcerId: row.outsourcerId }
        })
      } else if (OutsourceTypes.enterprise.val === row.outsourcerType) {
        this.$perHistory.push({ key: this.$pathKeys.ClientOutsourceDetail, query: { outsourcerId: row.outsourcerId } })
      }
    },
    tapProjectDetail(row) {
      this.$perHistory.push({ key: this.$pathKeys.ProjectOrderDetail, query: { orderNo: row.orderNo } })
    },
    tapSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    tapAddContract() {
      this.$perHistory.push(this.$pathKeys.ContractCreate)
    },
    tapLinkDetail(row) {
      this.$perHistory.push({
        key: this.$pathKeys.ContractDetail,
        query: { contractId: row.id }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.add-contract-line {
  padding: 20px 0;
}
</style>
