<template>
  <div class="app-container main-page">
    <div class="filter-line-container">
      <el-form class="filter-line-form" size="small">
        <el-form-item>
          <el-input placeholder="工单名称、编号" v-model="listQuery.keyword"/>
        </el-form-item>
        <el-form-item>
          <el-select v-model="listQuery.status" placeholder="请选择审核状态" clearable>
            <el-option
              v-for="(item, index) in FeeChangeStatusList"
              :key="index"
              :label="item.label"
              :value="item.val"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="queryList">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <elf-table
      :column-rules="tableRules"
      :data="list"
      :loading="tableLoading"
      bold-head
      align="left"
    >
      <template slot="attach" slot-scope="scope">
        <el-button type="text">查看</el-button>
      </template>
      <template slot-scope="scope" slot="status">
        <span v-if="scope.cell === FeeChangeStatus.readyAudit.prop" class="blue">待审核</span>
        <span v-else>{{ scope.cell === FeeChangeStatus.approve.prop ? '同意' : '拒绝' }}</span>
      </template>
      <template slot-scope="scope" slot="operation">
        <template v-if="scope.row.status === FeeChangeStatus.readyAudit.val">
          <el-button type="text" v-hasPermission="'costReview'" @click="audit(scope.row)">审核</el-button>
        </template>
        <template v-else>——</template>
      </template>
    </elf-table>
    <pagination
      :total="total"
      :pageNo.sync="listQuery.pageNo"
      :pageSize.sync="listQuery.pageSize"
      @pageChange="queryList"
    />
    <el-dialog
      width="40%"
      :visible.sync="auditDialog.show"
      title="变更审核"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <div v-cLoading="auditDialog.loading">
        <el-form label-width="120px">
          <el-form-item label="审核结果">
            <el-radio-group v-model="auditDialog.relationInfo.result">
              <el-radio :label="true">同意</el-radio>
              <el-radio :label="false">拒绝</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="sureAudit">确定</el-button>
            <el-button @click="auditDialog.show = false">取消</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { FeeChangeStatus, FeeChangeStatusList } from '../../config/enums'

import ApiProject from '@/apis/project'
import Utils from './../../utils'
import ElfTable from '../../components/elfTable/index'
import Pagination from '../../components/pagination/index'

function getAuditLabel(val) {
  let item = FeeChangeStatusList.find((item) => item.val === val)
  return item ? item.label : '-'
}
const timeReg = 'YYYY-MM-DD HH:mm'

const tableRules = [
  { label: '工程编号', prop: 'orderNo', width: '160px' },
  { label: '项目名称', prop: 'projectName', width: '140px' },
  { label: '项目类型', prop: 'projectType' }, // TODO 这个地方要加一个name
  { label: '项目负责人', prop: 'chargeUser', width: '120px', path: 'chargeUserInfo.name' },
  { label: '外包商', prop: 'outsourcerName' },
  { label: '申请人', prop: 'creatorUser', path: 'creatorUserInfo.name', width: '120px' },
  { label: '申请时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, timeReg), width: '140px' },
  { label: '变更类型', prop: 'type', render: (val) => (val === 1 ? '费用追加' : '费用退回') },
  { label: '变更金额', prop: 'totalAmount', render: (val) => `￥${Utils.li2yuan(val)}` },
  { label: '附件', prop: 'attach', slot: true },
  { label: '审核状态', prop: 'status', render: (val) => getAuditLabel(val) },
  { label: '审核人', prop: 'modifierUser', path: 'modifierUserInfo.name', render: (val) => val || '-', width: '120px' },
  {
    label: '审核时间',
    prop: 'modifyTime',
    render: (val) => (val ? Utils.timeFormat(val, timeReg) : '-'),
    width: '140px'
  },
  { label: '操作', prop: 'operation', slot: true, fixed: 'right', width: '140px' }
]

export default {
  name: 'changeFeeAudit',
  components: { Pagination, ElfTable },
  data() {
    return {
      FeeChangeStatusList,
      FeeChangeStatus,
      tableRules,
      total: 0,
      tableLoading: false,
      list: [],
      showAuditDialog: false,
      auditDialog: {
        show: false,
        loading: false,
        relationInfo: {
          result: true,
          recordId: ''
        }
      },
      listQuery: {
        pageSize: 10,
        pageNo: 1,
        keyword: '',
        status: ''
      }
    }
  },
  computed: {},
  mounted() {
    this.queryList()
  },
  methods: {
    initRelationInfo: () => ({
      result: true,
      recordId: ''
    }),
    audit(row) {
      this.auditDialog.show = true
      this.auditDialog.loading = false
      this.auditDialog.relationInfo = { ...this.initRelationInfo(), recordId: row.id }
    },
    sureAudit() {
      this.auditDialog.loading = true
      ApiProject.costAudit({
        recordId: this.auditDialog.relationInfo.recordId,
        result: this.auditDialog.relationInfo.result
      })
        .then(() => {
          this.auditDialog.show = false
          this.auditDialog.loading = false
          this.$message.success('成功审核')
          this.queryList()
        })
        .catch((err) => {
          this.auditDialog.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    queryList() {
      this.tableLoading = true
      ApiProject.costList(this.listQuery)
        .then((res) => {
          this.total = res.total
          this.list = res.result
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
        .finally(() => {
          this.tableLoading = false
        })
    }
  }
}
</script>

<style scoped></style>
