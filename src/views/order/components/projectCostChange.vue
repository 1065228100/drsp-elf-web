<template>
  <div class="project-cost-change-component" v-cLoading="loading">
    <div class="project-cost-change">
      <div class="module-title">
        <span>费用变更记录</span>
        <div class="operate-box">
          <el-button type="primary" size="small" @click="tapChangeCost" v-if="btnPermit">变更</el-button>
        </div>
      </div>
    </div>
    <div class="module-content">
      <div class="cost-add">
        <div class="module-line">
          <span class="title">费用追加:</span>
          累计{{ addTotal }}元
        </div>
        <div class="module-table" v-if="costAddList.length">
          <elf-table :column-rules="costChangeRules" :data="costAddList" bold-head align="left" table-size="medium">
            <template slot="attach" slot-scope="scope">
              <el-button v-if="scope.cell" type="text" @click="tapDownload(scope.cell)">下载</el-button>
              <span v-else>无</span>
            </template>
          </elf-table>
        </div>
      </div>
    </div>
    <div class="module-content">
      <div class="cost-add">
        <div class="module-line">
          <span class="title">费用退回:</span>
          累计{{ reduceTotal }}元
        </div>
        <div class="module-table" v-if="costReduceList.length">
          <elf-table :column-rules="costChangeRules" :data="costReduceList" bold-head align="left" table-size="medium">
            <template slot="attach" slot-scope="scope">
              <el-button v-if="scope.cell" type="text" @click="tapDownload(scope.cell)">下载</el-button>
              <span v-else>无</span>
            </template>
          </elf-table>
        </div>
      </div>
    </div>

    <el-dialog title="费用变更申请" :visible.sync="showDialog" width="680px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <project-cost-edit v-if="showDialog" :order-no="orderNo" @cancel="showDialog = false" @success="onSuccess" />
    </el-dialog>
  </div>
</template>

<script>
import ApiProject from '@/apis/project'
import ProjectCostEdit from './projectCostEdit'
import Utils from '@/utils'
import Tool from '@/utils/tool'
import ElfTable from '../../../components/elfTable/index'
import { FeeChangeStatusList, OrderStatus, ProjectModules } from '../../../config/enums'

/**
 * @return {string}
 */
function getAuditStatusLabel(val) {
  let item = FeeChangeStatusList.find((item) => item.val === val)
  return item ? item.label : '-'
}

const costChangeRules = [
  { label: '变更费用', prop: 'totalAmount', render: (val) => '￥' + Utils.li2yuan(val) },
  { label: '附件', prop: 'attach', slot: true },
  { label: '申请人', prop: 'applyUser', path: 'creatorUserInfo.name' },
  { label: '申请时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  { label: '备注', prop: 'memo' },
  { label: '审核状态', prop: 'status', render: (val) => getAuditStatusLabel(val) },
  { label: '审核人', prop: 'modifier', path: 'modifierUserInfo.name', render: (val) => val || '-' },
  {
    label: '审核时间',
    prop: 'modifyTime',
    render: (val) => {
      return val ? Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') : ''
    }
  }
]

export default {
  name: 'projectCostChange',
  components: { ElfTable, ProjectCostEdit },
  data() {
    return {
      costChangeRules,
      loading: false,
      addTotal: 0,
      reduceTotal: 0,
      costAddList: [],
      costReduceList: [],
      showDialog: false
    }
  },
  props: {
    orderNo: { type: String, required: true },
    status: { type: String, required: true }
  },
  computed: {
    btnPermit() {
      return this.statusModules.includes(ProjectModules.materialFeeBtn)
    },
    statusModules() {
      if (OrderStatus[this.status]) {
        return OrderStatus[this.status].modules || []
      }
      return []
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    queryList() {
      this.loading = true
      ApiProject.costGroup({ orderNo: this.orderNo })
        .then((res) => {
          this.loading = false
          this.costAddList = res.append || []
          this.costReduceList = res.refund || []
          this.addTotal = this.costAddList.reduce((total, item) => total + Utils.li2yuan(item.totalAmount), 0)
          this.reduceTotal = this.costReduceList.reduce((total, item) => total + Utils.li2yuan(item.totalAmount), 0)
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapChangeCost() {
      this.showDialog = true
    },
    onSuccess() {
      this.showDialog = false
      this.queryList()
    },
    tapDownload(url) {
      Tool.downloadFile(url)
    }
  }
}
</script>

<style scoped lang="scss">
@import './../style/orderDetailModule';

.project-cost-change-component {}
</style>
