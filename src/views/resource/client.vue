<template>
  <div class="app-container main-page client-page contentSetting">
    <OrgTree ref="orgTree" @selectOrg="selectOrg" placeholder="网点名称"></OrgTree>
    <div class="page-content">
      <PageTitle :title="`全部网点（${listQuery.total}）`">
        <el-button type="primary" size="small" @click="addClient(true)" v-hasPermission="'createClient'">新建网点</el-button>
        <el-button type="primary" size="small" @click="addClient(false)"
          v-hasPermission="'createChildClient'">新建子网点</el-button>
        <el-button type="primary" size="small" @click="changeService()"
          v-hasPermission="'changeStationBatch'">切换服务站</el-button>
      </PageTitle>
      <div class="table-box">
        <elf-table :data="list" :column-rules="tableRules" :loading="tableLoading" bold-head align="left" settingHeader>
          <template slot="operations" slot-scope="scope">
            <MenuAction :scope="scope" :menu="menuList" @edit="editRow(scope.row)" @delete="tapDelete(scope.row)"
              @change="changeServiceSingle(scope.row)"></MenuAction>
          </template>
        </elf-table>
        <pagination :total="listQuery.total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList" />
      </div>
    </div>
    <el-dialog :visible.sync="dialogInfo.show" :title="dialogTitle" width="800px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <client-add-edit @cancel="dialogInfo.show = false" @success="successChangeList" :dialog-info="dialogInfo"
        :disableParentId="false" ref="clientAddEdit" />
    </el-dialog>
    <el-dialog :visible.sync="serviceDialogVisible" title="切换服务站" width="1200px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <change-service @cancel="serviceDialogVisible = false" @success="successChangeServiceList" :dialog-info="dialogInfo"
        ref="changeService" />
    </el-dialog>
    <el-dialog :visible.sync="serviceDialogSingleVisible" title="切换服务站" width="500px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <change-service-single @cancel="serviceDialogSingleVisible = false" @success="successChangeServiceList"
        v-if="serviceDialogSingleVisible" :dialog-info="dialogInfo" ref="changeServiceSingle" />
    </el-dialog>
  </div>
</template>

<script>
import OrgTree from "./components/orgTree.vue"
import ClientStations from '@/components/business/clientStations'
import Utils from '@/utils'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/contentSettingStyle'
import ClientAddEdit from './components/clientAddEdit'
import ChangeService from './components/changeService'
import ChangeServiceSingle from './components/changeServiceSingle'
import ApiCustomer from '@/apis/customer'
import $broadcast, { BroadcastTypes } from '../../script/broadcast'
import PageTitle from '@/components/pageTitle'
import MenuAction from "@/components/menuAction"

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
  { prop: 'name', label: '网点名称', width: '140px' },
  { prop: 'code', label: '组织代码', width: '120px', render: (val) => val || '-' },
  { prop: 'type', label: '网点类型', width: '120px', render: (val) => formatType(val) || '-' },
  { prop: 'parentName', label: '上级网点', render: (val) => val || '-', width: '140px' },
  { prop: 'contact', label: '联系人' },
  { prop: 'contactTel', label: '联系电话', width: '120px' },
  { label: '地址', prop: 'address', render: (val) => Utils.getFullAddress(val), width: 160, showOverflowTooltip: true },
  { prop: 'providerName', label: '所属网点', render: (val) => val || '-', width: '120px' },
  { prop: 'ownerUserName', label: '负责人', width: '120px' },
  { prop: 'createTime', label: '创建时间', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm'), width: '160px' },
  { prop: 'operations', label: '操作', slot: true, width: '60px', fixed: 'right' }
]
export default {
  name: 'client',
  components: { OrgTree, MenuAction, PageTitle, ClientAddEdit, Pagination, ElfTable, ClientStations, ChangeService, ChangeServiceSingle },
  data() {
    return {
      tableRules,
      list: [],
      tableLoading: false,
      serviceDialogVisible: false,
      serviceDialogSingleVisible: false,
      dialogInfo: {
        show: false,
        isEdit: false, //是都是编辑
        isRoot: false, //是否是根网点
        clientInfo: '' //带过去的表格网点信息  新增貌似不需要
      },
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        syncStatusFilter: true,
        includeChildAll: true
      },
      menuList: [
        { label: '编辑', elIcon: 'edit', eventName: 'edit', permission: 'editClient' },
        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delClient' },
        { label: '切换站点', elIcon: 'refresh', eventName: 'change', permission: 'changeStation' },
      ],
    }
  },
  watch: {
    '$route.query.nodeId'() {
      this.listQuery.pageNo = 1
      this.queryList()
    }
  },
  computed: {
    clientId() {
      return this.listQuery.customerId
    },
    dialogTitle() {
      if (this.dialogInfo.isEdit) {
        return '编辑网点'
      } else if (this.dialogInfo.isRoot) {
        return '新建网点'
      }
      return '新建子网点'
    }
  },
  methods: {
    //机构切换事件
    selectOrg(e) {
      this.listQuery.customerId = e.id
      this.listQuery.pageNo = 1
      this.queryList()
    },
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
    successChangeServiceList() {
      this.serviceDialogVisible = false
      this.serviceDialogSingleVisible = false
      this.listQuery.pageNo = 1
      this.queryList()
    },
    async queryList() {
      try {
        this.tableLoading = true
        const res = await ApiCustomer.customerPage(this.listQuery)
        this.tableLoading = false
        this.list = res.result || []
        this.listQuery.total = res.total
      } catch (err) {
        this.tableLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    successChangeList() {
      this.dialogInfo.show = false
      $broadcast.emit(BroadcastTypes.updateClientTree)
      this.listQuery.pageNo = 1
      this.queryList()
    },
    nodeChange(node) {
      const current = this.$router.currentRoute
      const targetPage = {
        path: current.path,
        query: Object.assign({ ...current.query }, { nodeId: node.id, name: node.name })
      }
      this.listQuery.pageNo = 1
      if (this.$route.query.nodeId !== node.id) {
        this.$router.replace(targetPage)
      }
    },
    addClient(isRoot) {
      if (!this.clientId && !isRoot) {
        this.$message.info('请选择站点')
        return
      }
      this.dialogInfo.isRoot = isRoot
      this.dialogInfo.isEdit = false
      this.dialogInfo.clientInfo = { parentId: this.$route.query.nodeId }
      this.dialogInfo.show = true
      setTimeout(() => {
        this.$refs.clientAddEdit.initDialogData()
      }, 1)
    },
    editRow(row) {
      this.dialogInfo.isRoot = false
      this.dialogInfo.isEdit = true
      this.dialogInfo.clientInfo = row
      this.dialogInfo.show = true
      setTimeout(() => {
        this.$refs.clientAddEdit.initEditData()
      }, 1)
    },
    async tapDelete(data) {
      await this.$esConfirm({ content: `是否删除本地网点【${data.name}】？` })
      ApiCustomer.clientDelete({ id: row.id })
        .then(() => {
          this.pageLoading = false
          this.$message.success('删除成功')
          this.successChangeList()
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
  }
}
</script>

<style scoped lang="scss">
.client-page {
  padding: 0;
  position: relative;
  display: flex;

  .page-content {
    padding: 20px;
    height: calc(100vh - 58px);
    overflow-y: auto;
    box-sizing: border-box;
    flex: 1;
    position: relative;

    .operation-line {
      padding: 10px 20px;
      border-bottom: 1px solid #ccc;
    }

  }
}

/deep/ .el-form-item__content {
  line-height: 32px;
}
</style>
