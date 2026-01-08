<template>
  <div class="app-container main-page client-page contentSetting">
    <OrgTree ref="orgTree" @selectOrg="selectOrg" source="bank" placeholder="网点名称"></OrgTree>
    <div class="page-content">
      <PageTitle :title="`全部网点（${listQuery.total}）`">
        <el-button
          type="primary"
          size="small"
          @click="$refs.changeBranchTypes.init()"
          v-hasPermission="'switchBranchTypes'"
          >切换网点类型</el-button
        >
        <el-button type="primary" size="small" @click="changeService()" v-hasPermission="'externalChangeStationBatch'"
          >批量切换站点</el-button
        >
      </PageTitle>
      <div class="table-box filter-line-form">
        <form-content
          ref="searchData"
          type="search"
          :formTitle="searchTitle"
          :formData="listQuery"
          formLabelWidth="80px"
        >
          <template slot="perviderList">
            <el-cascader
              v-model="listQuery.perviderList"
              style="width: 200px"
              placeholder="请选择服务站点"
              :options="serviceStationList"
              :props="{ multiple: true, checkStrictly: true, value: 'id', label: 'name' }"
              clearable
              :show-all-levels="false"
              :collapse-tags="true"
              size="small"
              @change="perviderChange"
              popper-class="contentSettingCheckItemList-orgCascaderNew"
              class="contentSettingCheckItemList-orgTree"
            >
            </el-cascader>
          </template>
          <el-button :disabled="tableLoading" size="small" @click="search()" type="primary">查询</el-button>
          <el-button :disabled="tableLoading" size="small" @click="reset()">重置</el-button>
        </form-content>
        <div class="fec" style="padding-bottom: 10px">
          <span style="padding-right: 10px">包含辖内</span>
          <el-switch :disabled="tableLoading" v-model="listQuery.includeChildAll" @change="search()" />
        </div>
        <elf-table
          ref="tableData"
          align="left"
          :data="list"
          :column-rules="externalBranchesTableTitle"
          bold-head
          :loading="tableLoading"
          settingHeader
        >
          <template slot-scope="scope" slot="operations">
            <MenuAction :scope="scope" :menu="menuList" @change="changeServiceSingle(scope.row)"></MenuAction>
          </template>
        </elf-table>
        <pagination
          :total="listQuery.total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
      </div>
    </div>
    <el-dialog
      :visible.sync="dialogInfo.show"
      :title="dialogTitle"
      width="1000px"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <client-add-edit
        @cancel="dialogInfo.show = false"
        @success="successChangeList"
        :dialog-info="dialogInfo"
        :disableParentId="false"
        ref="clientAddEdit"
      />
    </el-dialog>
    <el-dialog
      :visible.sync="serviceDialogVisible"
      title="切换服务站"
      width="1000px"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <change-service
        @cancel="serviceDialogVisible = false"
        @success="successChangeServiceList"
        :dialog-info="dialogInfo"
        ref="changeService"
        :isBank="true"
      />
    </el-dialog>
    <el-dialog
      :visible.sync="serviceDialogSingleVisible"
      title="切换服务站"
      width="500px"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <change-service-single
        type="externalBranches"
        @cancel="serviceDialogSingleVisible = false"
        @success="successChangeServiceList"
        v-if="serviceDialogSingleVisible"
        :dialog-info="dialogInfo"
        ref="changeServiceSingle"
      />
    </el-dialog>
    <!-- 切换网点类型 -->
    <ChangeBranchTypes ref="changeBranchTypes" :branchTypesList="branchTypesList" @success="search"></ChangeBranchTypes>
  </div>
</template>

<script>
import OrgTree from './components/orgTree.vue'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/contentSettingStyle'
import ClientAddEdit from './components/clientAddEdit'
import ChangeService from './components/changeService'
import ChangeServiceSingle from './components/changeServiceSingle'
import ApiCustomer from '@/apis/customer'
import $broadcast, { BroadcastTypes } from '../../script/broadcast'
import MenuAction from '@/components/menuAction'
import { externalBranchesTableTitle, externalBranchesSearchTitle } from './formdes'
import PageTitle from '@/components/pageTitle'
import ChangeBranchTypes from './components/changeBranchTypes'
import ApiUser from '@/apis/user'

export default {
  name: 'client',
  components: {
    OrgTree,
    ClientAddEdit,
    Pagination,
    ElfTable,
    ChangeService,
    ChangeServiceSingle,
    MenuAction,
    PageTitle,
    ChangeBranchTypes
  },
  data() {
    return {
      externalBranchesTableTitle,
      list: [],
      tableLoading: false,
      serviceDialogVisible: false,
      serviceDialogSingleVisible: false,
      total: 0,
      dialogInfo: {
        show: false,
        isEdit: false, //是都是编辑
        isRoot: false, //是否是根客户
        clientInfo: '' //带过去的表格客户信息  新增貌似不需要
      },
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        customerId: '',
        syncStatusFilter: true,
        customerProviderName: '',
        perviderList: [],
        providerIds: [],
        includeChildAll: true,
        total: 0
      },
      searchTitle: externalBranchesSearchTitle,
      menuList: [{ label: '切换站点', elIcon: 'refresh', eventName: 'change', permission: 'externalChangeStation' }],
      serviceStationList: [],
      branchTypesList: [] //网点类型列表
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
      return this.$route.query.nodeId
    },
    dialogTitle() {
      if (this.dialogInfo.isEdit) {
        return '编辑客户'
      } else if (this.dialogInfo.isRoot) {
        return '新建客户'
      }
      return '新建子客户'
    }
  },
  mounted() {
    this.getServiceStation()
    this.getDictionaryValueList()
  },
  methods: {
    //机构切换事件
    selectOrg(e) {
      this.listQuery.customerId = e.id
      this.search()
    },
    //查询
    search() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    //重置
    reset() {
      this.listQuery.customerProviderName = ''
      this.listQuery.perviderList = []
      this.listQuery.providerIds = []
      this.search()
    },
    //获取服务站树
    async getServiceStation() {
      const { result } = await ApiCustomer.providerChildTree({})
      this.serviceStationList = this.getTreeData(result)
    },

    async getDictionaryValueList() {
      const data = await ApiUser.getDictionaryValueList({ dictionaryCode: 'wd_lx' })
      const branchTypesList = data || []
      branchTypesList.forEach((v) => {
        v.key = v.enumValue
        v.label = v.enumName
      })
      this.branchTypesList = data
    },
    //更新tree
    getTreeData(data) {
      for (let i = 0; i < data.length; i++) {
        const v = data[i].children
        if (v.length < 1) {
          data[i].children = undefined
        } else {
          this.getTreeData(v)
        }
      }
      return data
    },
    //服务站切换站点事件
    perviderChange(e) {
      this.listQuery.providerIds = []
      e.forEach((v) => {
        this.listQuery.providerIds.push(v[v.length - 1])
      })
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
    tapDelete(row) {
      this.$confirm('是否删除客户 ' + row.name, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.pageLoading = true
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
        })
        .catch(() => {})
    },

    // 分页——当前页数变换
    pageChange(page) {
      this.listQuery.pageNo = page
      this.queryList()
    },
    pageSizeChange(page) {
      this.listQuery.pageNo = 1
      this.listQuery.pageSize = page
      this.queryList()
    }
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
