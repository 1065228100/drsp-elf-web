<template>
  <div class="app-container main-page service-station-page contentSetting">
    <!-- <div class="org-station-select">
      <org-stations @node-change="nodeChange" section-title="服务站设置"/>
    </div> -->
    <OrgTree ref="orgTree" @selectOrg="selectOrg" placeholder="站点名称"></OrgTree>
    <div class="page-content">
      <PageTitle :title="`全部机构（${listQuery.total}）`">
        <el-button @click="connectInformation()" v-hasPermission="'connectInformation'" size="small" type="primary"
          >关联信息化</el-button
        >
        <el-button @click="connectSetting()" v-hasPermission="'connect'" size="small" type="primary"
          >关联配置</el-button
        >
      </PageTitle>
      <div class="fec" style="padding-bottom: 10px">
        <span style="padding-right: 10px">包含辖内</span>
        <el-switch :disabled="tableLoading" v-model="listQuery.includeChildAll" @change="search()" />
      </div>
      <div class="table-box">
        <elf-table :column-rules="tableRules" :data="list" :loading="tableLoading" bold-head align="left" settingHeader>
          <template slot-scope="{ cell }" slot="customerList">
            <div class="customer-list" v-if="cell">
              <div class="customer-line" v-for="item in cell.slice(0, 3)" :key="item.id">
                {{ item.name }}{{ item.customerProviderName ? `(${item.customerProviderName})` : '' }}
              </div>
            </div>
            <div class="more-box" v-if="cell && cell.length > 3">
              <span>...</span>
              <el-popover placement="right" width="400" trigger="click">
                <div class="customer-list-dialog service-station">
                  <el-tag class="text-overflow" v-for="item in cell" :key="item.id" type="success">
                    {{ item.name }}{{ item.customerProviderName ? `(${item.customerProviderName})` : '' }}
                  </el-tag>
                </div>
                <el-button slot="reference" type="text">查看更多</el-button>
              </el-popover>
            </div>
            <div v-if="!cell || !cell.length">—</div>
          </template>
          <template slot-scope="{ cell }" slot="moduleTypeDescList">
            <div>{{ cell && cell.length && Array.isArray(cell) ? cell.join('，') : '—' }}</div>
          </template>
          <!-- <el-button type="text" @click="editRow(row)" v-hasPermission="'editServices'">编辑</el-button>
            <el-button type="text" @click="deleteRow(row)" v-if="currentOrgId !== row.id"
            v-hasPermission="'delServices'">删除</el-button>-->
          <!-- <el-button type="text" @click="tapShareClient(row)" v-hasPermission="'distribute'">分发客户</el-button>
            <el-button type="text" @click="tapOrderNumConfig(row)" v-hasPermission="'grabOrder'">抢单配置</el-button> -->
          <template slot-scope="scope" slot="operations">
            <MenuAction
              :scope="scope"
              :menu="menuList"
              @thumb="tapShareClient(scope.row)"
              @edit="tapOrderNumConfig(scope.row)"
            />
          </template>
        </elf-table>
        <pagination
          :total="listQuery.total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
        />
      </div>
    </div>
    <el-dialog
      :close-on-click-modal="false"
      :visible.sync="dialogInfo.show"
      :title="dialogInfo.isEdit ? '编辑网点' : '新建网点类'"
      width="700px"
      custom-class="contentSettingDialog"
    >
      <station-add-edit
        :dialog-info="dialogInfo"
        :current-node-id="dialogInfo.currentNode"
        v-if="dialogInfo.show"
        @success="successBack"
        @cancel="dialogInfo.show = false"
      />
    </el-dialog>
    <el-dialog
      width="90%"
      :close-on-click-modal="false"
      :visible.sync="showShareClient"
      title="分发客户"
      :append-to-body="true"
      top="5vh"
      custom-class="contentSettingDialog"
    >
      <share-client
        :row-info="currentRow"
        :provider-id="currentRow && currentRow.id"
        :provider-name="currentRow && currentRow.name"
        @success="successBack"
        @cancel="showShareClient = false"
        ref="shareClient"
      />
    </el-dialog>

    <el-dialog :visible.sync="configInfo.show" title="抢单配置" custom-class="contentSettingDialog" width="500px">
      <el-form>
        <FormInputNumber
          :title="`持有${orderTypeToLabel(item.orderType)}最大数量`"
          :max="999"
          v-for="(item, index) in configInfo.form.configs"
          v-model="item.limitNum"
          :key="`number${item.orderType}-index`"
          placeholder="请输入数量"
          :precision="0"
        ></FormInputNumber>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="configInfoCancel()">取 消</el-button>
        <el-button type="primary" @click="configInfoSubmit()">保 存</el-button>
      </span>
    </el-dialog>

    <el-dialog :visible.sync="connectDialog.show" title="关联配置" custom-class="contentSettingDialog" width="600px">
      <ConnectDialogForm ref="connectDialogForm" />
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="connectDialogCancel()">取消</el-button>
        <el-button size="small" type="primary" @click="connectSubmit()">确定</el-button>
      </span>
    </el-dialog>

    <!-- 关联信息化弹窗 -->
    <ConnectInformationDialog ref="connectInformationDialog" @success="search"></ConnectInformationDialog>
  </div>
</template>

<script>
import OrgTree from '@/components/orgTree/childTreeIndex'
import PageTitle from '@/components/pageTitle'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/contentSettingStyle'
import StationAddEdit from './components/stationAddEdit'
import ApiProvider from '@/apis/provider'
import $broadcast, { BroadcastTypes } from '@/script/broadcast'
import ShareClient from './components/shareClient'
import ConnectDialogForm from './components/connectDialogForm'
import Utils from '@/utils'
import { FormInputNumber } from '@/components/form'
import MenuAction from '@/components/menuAction'
import ConnectInformationDialog from './components/connectInformationDialog'

const tableRules = [
  { label: '站点名称', prop: 'name', width: 120, showOverflowTooltip: true },
  { label: '上级站点', prop: 'parentName', render: (val) => val || '—', width: 120, showOverflowTooltip: true },
  { label: '负责人', prop: 'adminName', render: (val) => val || '—', width: 150, showOverflowTooltip: true },
  {
    label: '详细地址',
    prop: 'address',
    render: (val) => Utils.getFullAddress(val) || '',
    width: '200px',
    showOverflowTooltip: true
  },
  { label: '服务网点', prop: 'customerList', slot: true, width: 180 },
  { label: '关联字段模块', prop: 'moduleTypeDescList', slot: true, width: 120 },
  { label: '操作', prop: 'operations', slot: true, width: 60, fixed: 'right' }
]
export default {
  name: 'serviceStation',
  components: {
    PageTitle,
    MenuAction,
    ShareClient,
    StationAddEdit,
    Pagination,
    ElfTable,
    OrgTree,
    FormInputNumber,
    ConnectDialogForm,
    ConnectInformationDialog
  },
  data() {
    return {
      tableRules,
      list: [],
      tableLoading: false,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        id: '',
        includeChildAll: true
      },
      dialogInfo: {
        show: false,
        isEdit: false,
        currentNode: '',
        stationInfo: null
      },
      showShareClient: false,
      currentRow: null,
      configInfo: {
        show: false,
        form: {
          providerId: '',
          type: 1,
          configs: [
            { limitNum: null, memo: '', orderType: 1 },
            { limitNum: null, memo: '', orderType: 2 },
            { limitNum: null, memo: '', orderType: 3 },
            { limitNum: null, memo: '', orderType: 4 }
          ]
        }
      },
      connectDialog: {
        show: false
      },
      menuList: [
        { label: '分发客户', elIcon: 'thumb', eventName: 'thumb' },
        { label: '抢单配置', elIcon: 'edit-outline', eventName: 'edit' }
      ]
    }
  },
  computed: {
    currentOrgId() {
      return this.$store.getters.orgId
    }
  },
  methods: {
    //机构切换事件
    selectOrg(e) {
      this.listQuery.id = e.orgId
      this.search()
    },
    //查询
    search() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    //打开关联信息化弹窗
    connectInformation() {
      this.$refs.connectInformationDialog.init()
    },
    //打开关联配置弹窗
    connectSetting() {
      this.connectDialog.show = true
      setTimeout(() => {
        this.$refs.connectDialogForm.initLeftTreeData()
      }, 1)
    },
    connectDialogCancel() {
      this.connectDialog.show = false
    },
    orderTypeToLabel(type) {
      if (type === 1) return '维修单'
      if (type === 2) return '工程单'
      if (type === 3) return '巡检单'
      if (type === 4) return '事项单'
    },
    //分发客户
    tapShareClient(row) {
      this.currentRow = row
      this.showShareClient = true
      setTimeout(() => {
        this.$refs.shareClient.initLeftTreeData(0, row)
      }, 1)
    },
    //打开 抢单配置弹窗
    async tapOrderNumConfig(row) {
      this.configInfo.show = true
      const res = await ApiProvider.getConfigOrderInfo({ providerId: row.id })
      this.configInfo.form = res
      if (this.configInfo.form.configs.length == 0) {
        this.configInfo.form.configs = [
          { limitNum: undefined, memo: '', orderType: 1 },
          { limitNum: undefined, memo: '', orderType: 2 },
          { limitNum: undefined, memo: '', orderType: 3 },
          { limitNum: undefined, memo: '', orderType: 4 }
        ]
      }
    },
    //抢单配置弹窗 - 确定
    async connectSubmit() {
      let moduleConfigs = this.$refs.connectDialogForm.moduleConfigs
      let res = await ApiProvider.providerConfigModuleSetting({ moduleConfigs: moduleConfigs })
      this.$message.success('关联配置成功')
      this.connectDialog.show = false
      this.queryList()
    },
    //抢单配置弹窗 - 确定
    async configInfoSubmit() {
      let isCheck = false
      this.configInfo.form.configs.forEach((item) => {
        if (item.limitNum != 0 && !item.limitNum) {
          isCheck = true
        }
      })
      if (isCheck) return this.$message.error('请填写配置数量')
      await ApiProvider.setConfigOrderInfo(this.configInfo.form)
      this.$message.success('抢单配置成功')
      this.queryList()
      this.configInfoCancel()
    },
    //抢单配置弹窗 - 取消
    configInfoCancel() {
      this.configInfo.show = false
    },
    queryList() {
      this.tableLoading = true
      ApiProvider.providerChildList(this.listQuery)
        .then((res) => {
          this.tableLoading = false
          this.list = res.result
          this.listQuery.total = res.total
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    successBack() {
      this.dialogInfo.show = false
      this.currentRow = null
      this.showShareClient = false
      this.queryList()
      this.updateStation()
    },
    tapAddStation() {
      if (this.$route.query.nodeId) {
        //点击添加网点
        this.dialogInfo.isEdit = false
        this.dialogInfo.stationInfo = {
          parentId: this.$route.query.nodeId,
          parentName: this.$route.query.name
        }
        this.dialogInfo.currentNode = this.$route.query.nodeId
        this.dialogInfo.show = true
      } else {
        this.$message.info('请选择左侧服务站点')
      }
    },
    updateStation() {
      $broadcast.emit(BroadcastTypes.updateProviderTree)
    },
    tapSetProcess(row) {
      this.$log('流程设置', row)
    },
    editRow(row) {
      this.dialogInfo.isEdit = true
      this.dialogInfo.stationInfo = row
      this.dialogInfo.currentNode = row.id
      this.dialogInfo.show = true
    },
    deleteRow(row) {
      this.$log('删除行', row)
      this.$msgbox({
        title: '提示',
        message: '确定删除该站点么？',
        confirmButtonText: '确定删除',
        showCancelButton: true,
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.tableLoading = true
          ApiProvider.providerDelete({ id: row.id })
            .then(() => {
              this.$message.success('删除成功')
              this.queryList()
              this.updateStation()
            })
            .catch((err) => {
              this.tableLoading = false
              this.$message.error(err.errMsg || '删除失败')
            })
        })
        .catch(() => {})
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
    }
  }
}
</script>

<style scoped lang="scss">
.service-station-page {
  padding: 0;
  overflow: hidden;
  display: flex;

  .page-content {
    position: relative;
    padding: 20px;
    box-sizing: border-box;
    flex: 1;
    height: calc(100vh - 58px);
    overflow-y: auto;

    .operation-line {
      padding: 10px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #ccc;
    }
  }

  .customer-list {
    font-size: 14px;

    .customer-line + .customer-line {
      margin-top: 5px;
    }
  }

  .more-box {
    span {
      margin-right: 10px;
    }
  }
}
</style>

<style lang="scss">
.customer-list-dialog.service-station {
  max-height: 500px;
  overflow-y: scroll;
  display: grid;
  grid-template-columns: repeat(2, 45%);
  grid-row-gap: 10px;
  grid-column-gap: 3%;

  .el-tag {
    margin-left: 10px;
  }
}
</style>
