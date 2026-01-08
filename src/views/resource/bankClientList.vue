<template>
  <div class="app-container main-page client-page contentSetting">
    <div class="client-station-select">
      <client-stations source="bank" @node-change="nodeChange" />
    </div>
    <div class="page-content">
      <div class="operation-line">
        <el-button type="primary" size="small" @click="changeService()"
          v-hasPermission="'bankChangeStationBatch'">切换服务站</el-button>
      </div>
      <div class="table-box">
        <elf-table :data="list" :column-rules="tableRules" bold-head :loading="loading" align="left">
          <template slot="operation" slot-scope="scope">
            <el-button type="text" @click="tapEdit(scope.row)" v-hasPermission="'bankEditClient'">编辑</el-button>
            <el-button type="text" @click="changeServiceSingle(scope.row)"
              v-hasPermission="'bankChangeStation'">切换服务站</el-button>
          </template>
        </elf-table>
        <pagination :total="total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList" />
      </div>
    </div>
    <el-dialog :visible.sync="dialogInfo.show" title="编辑客户" width="800px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <client-add-edit :dialog-info="dialogInfo" is-connect @cancel="dialogInfo.show = false" @success="successBack"
        :disableParentId="true" ref="clientAddEdit" />
    </el-dialog>
    <el-dialog :visible.sync="serviceDialogVisible" title="切换服务站" width="1200px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <change-service @cancel="serviceDialogVisible = false" @success="successChangeList" :dialog-info="dialogInfo"
        ref="changeService" :isBank="true" />
    </el-dialog>
    <el-dialog :visible.sync="serviceDialogSingleVisible" title="切换服务站" width="500px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <change-service-single @cancel="serviceDialogSingleVisible = false" @success="successChangeList"
        :dialog-info="dialogInfo" ref="changeServiceSingle" :isBank="true" />
    </el-dialog>
  </div>
</template>

<script>
import ApiCustomer from '@/apis/customer'
import Utils from '@/utils'
import ElfTable from '@/components/elfTable/index'
import ClientAddEdit from './components/clientAddEdit'
import ClientStations from '@/components/business/clientStations'
import $broadcast, { BroadcastTypes } from '../../script/broadcast'
import Pagination from '@/components/pagination/contentSettingStyle'
function formatType(type) {
  let obj = {
    0: '总行',
    1: '分行',
    2: '支行',
    3: '营业网点',
    4: '离行自助'
  }
  return obj[type]
}
const tableRules = [
  { label: '客户名称', prop: 'name', width: '160px' },
  { prop: 'type', label: '客户类型', width: '120px', render: (val) => formatType(val) || '-' },
  { label: '上级客户', prop: 'parentName', width: '120px', render: (val) => (val ? val : '-') },

  { label: '客户code', prop: 'code', width: '160px' },
  { label: '联系人', prop: 'contact', width: '120px' },
  { label: '联系电话', prop: 'contactTel', width: '140px' },
  {
    label: '地址',
    prop: 'address',
    width: '160px',
    render: (val) => Utils.getFullAddress(val),
    width: '160px',
    showOverflowTooltip: true
  },
  { label: '所属站点', prop: 'providerName', width: '160px' },
  { prop: 'charge', label: '负责人', path: 'supervisorUser.name', width: '120px' },
  { prop: 'createTime', label: '创建时间', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm'), width: '160px' },
  { label: ' 操作', prop: 'operation', slot: true, fixed: 'right', width: '160px' }
]
import ChangeService from './components/changeService'
import ChangeServiceSingle from './components/changeServiceSingle'

export default {
  name: 'bankClientList',
  components: { ClientAddEdit, ElfTable, ClientStations, Pagination, ChangeService, ChangeServiceSingle },
  data() {
    return {
      loading: false,
      list: [],
      total: 0,
      tableRules,
      dialogInfo: {
        show: false,
        source: 'bank',
        isEdit: true, //是都是编辑
        isRoot: false, //是否是根客户
        clientInfo: '' //带过去的表格客户信息  新增貌似不需要
      },
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        syncStatusFilter: true
      },
      serviceDialogVisible: false,
      serviceDialogSingleVisible: false
    }
  },
  watch: {
    '$route.query.nodeId'() {
      this.listQuery.pageNo = 1
      this.queryList()
    }
  },
  created() {
    if (this.$route.query && this.$route.query.nodeId) {
      this.listQuery.pageNo = 1
      this.queryList()
    }
  },
  methods: {
    changeService() {
      this.serviceDialogVisible = true
      setTimeout(() => {
        this.$refs.changeService.initLeftTreeData(0)
      }, 1)
    },
    changeServiceSingle(row) {
      this.serviceDialogSingleVisible = true
      setTimeout(() => {
        this.$refs.changeServiceSingle.initLeftTreeData(0, row)
      }, 1)
    },
    successChangeList() {
      this.serviceDialogVisible = false
      this.serviceDialogSingleVisible = false
      this.listQuery.pageNo = 1
      this.queryList()
    },
    nodeChange(node) {
      const current = this.$router.currentRoute
      const targetPage = {
        path: current.path,
        query: Object.assign({ ...current.query }, { nodeId: node.id, name: node.name })
      }
      if (this.$route.query.nodeId !== node.id) {
        this.$router.replace(targetPage)
      }
    },
    tapEdit(row) {
      this.dialogInfo.clientInfo = row
      this.dialogInfo.show = true
      this.queryList()
      setTimeout(() => {
        this.$refs.clientAddEdit.initEditData()
      }, 1)
    },
    successBack() {
      this.dialogInfo.show = false
      $broadcast.emit(BroadcastTypes.updateClientTree)
      this.listQuery.pageNo = 1
      this.queryList()
    },
    queryList() {
      if (this.$route.query.nodeId) {
        this.tableLoading = true
        ApiCustomer.customerPage({ customerId: this.$route.query.nodeId, ...this.listQuery })
          .then((res) => {
            this.tableLoading = false
            this.list = res.result || []
            this.total = res.total
          })
          .catch((err) => {
            this.tableLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    }
  }
}
</script>

<style scoped lang="scss">
.client-page {
  padding: 0;
  position: relative;

  .client-station-select {
    border-right: 1px solid #ccc;
    //border-right: 1px solid #ccc;
    float: left;
    width: 260px;
    height: calc(100vh - 58px);

    /*定义滚动条轨道 内阴影+圆角*/
    &::-webkit-scrollbar-track {
      //box-shadow: inset 0 0 6px #f5f6f7;
      border-radius: 5px;
      background-color: #f5f6f7;
    }

    /*定义滚动条高宽及背景*/
    &::-webkit-scrollbar {
      width: 5px;
    }

    /*定义滚动条滑块*/
    &::-webkit-scrollbar-thumb {
      background-color: #606266;
      border-radius: 5px;
    }
  }

  .page-content {
    height: calc(100vh - 58px);
    overflow-y: auto;

    .operation-line {
      padding: 10px 20px;
      border-bottom: 1px solid #ccc;
    }

    position: relative;
    margin-left: 260px;
    /*flex: 1;*/
    padding: 0;

    .table-box {
      padding: 20px;
    }
  }
}
</style>
