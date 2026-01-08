<template>
  <div class="app-container main-page engineer-page contentSetting">
    <div class="org-station-select">
      <org-stations @node-change="nodeChange"/>
    </div>
    <div class="page-content">
      <div class="title-line">
        <div class="title">{{ providerName }}</div>
        <div>
          <el-button
            type="primary"
            size="small"
            @click="addEngineer"
            v-hasPermission="'createEngineer'"
          >添加工程师</el-button>
        </div>
      </div>
      <div class="filter-line">
        <div class="batch-box">
          <el-button size="small" type="primary" v-hasPermission="'batExportEngineer'">批量导出</el-button>
          <el-button
            size="small"
            type="primary"
            @click="batchDialogInfo.show = true"
            v-hasPermission="'batCreateEngineer'"
          >批量导入</el-button>
        </div>
        <div class="filter-box">
          <el-input class="filter-key" size="small" v-model="listQuery.name" placeholder="工程师姓名"/>
          <el-input class="filter-key" size="small" v-model="listQuery.phone" placeholder="工程师手机号"/>
          <el-button size="small" type="primary" @click="search">查询</el-button>
        </div>
      </div>
      <div class="table-box">
        <elf-table
          :column-rules="tableRules"
          :data="list"
          :loading="tableLoading"
          bold-head
          align="left"
        >
          <template slot="operation" slot-scope="{ row }">
            <el-button type="text" @click="linkDetail(row)">查看</el-button>
            <el-button type="text" @click="edit(row)" v-hasPermission="'editEngineer'">编辑</el-button>
            <el-button type="text" @click="deleteRow(row)" v-hasPermission="'delEngineer'">删除</el-button>
          </template>
        </elf-table>
        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
        />
      </div>
    </div>
    <el-dialog
      :title="dialogInfo.isEdit ? '编辑工程师' : '添加工程师'"
      :visible.sync="dialogInfo.show"
      width="500px"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <engineer-add-edit
        v-if="dialogInfo.show"
        :dialog-info="dialogInfo"
        @cancel="dialogInfo.show = false"
        @success="successDialog"
      />
    </el-dialog>
    <el-dialog
      title="批量添加"
      :visible.sync="batchDialogInfo.show"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <el-form label-width="120px" size="small" v-cLoading="batchDialogInfo.loading">
        <el-form-item label="文件">
          <sheet-upload @changeFile="(val) => (batchFile = val)"/>
        </el-form-item>
        <el-form-item>
          <el-button @click="batchDialogInfo.show = false">取消</el-button>
          <el-button @click="sureBatchUpload" type="primary">确定</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import OrgStations from '../../components/business/orgStations'
import ApiEngineer from '@/apis/engineer'
import ElfTable from '../../components/elfTable/index'
import Utils from '@/utils'
import Pagination from '../../components/pagination/contentSettingStyle'
import EngineerAddEdit from './components/engineerAddEdit'
import SheetUpload from '../../components/sheetUpload/index'
import { XhrContentTypes } from '@/config/enums'
import AddEngineerArchive from './components/addEngineerArchive'

const tableRules = [
  { label: '姓名', prop: 'name', width: 120, fixed: true },
  { label: '手机号', prop: 'phone', width: 120 },
  { label: '所属站点', prop: 'providerName', width: 140 },
  { label: '累计接单', prop: 'orderAllNum' },
  { label: '完成工单', prop: 'orderFinishNum' },
  { label: '实名状态', prop: 'authStatus', render: (val) => (val === 1 ? '已完成' : '未完成') },
  { label: '创建时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm'), width: 140 },
  { label: '操作', prop: 'operation', slot: true, fixed: 'right', width: 180 }
]
export default {
  name: 'engineer',
  components: { AddEngineerArchive, SheetUpload, EngineerAddEdit, Pagination, ElfTable, OrgStations },
  data() {
    return {
      tableRules,
      tableLoading: false,
      list: [],
      total: 0,
      listQuery: { pageNo: 1, pageSize: 10, name: '', phone: '' },
      dialogInfo: {
        isEdit: false,
        show: false,
        engineerInfo: null
      },
      batchFile: '',
      batchDialogInfo: {
        show: false,
        loading: false
      },
      dialogArchive: {
        show: false,
        engineerInfo: null
      }
    }
  },
  computed: {
    providerName() {
      return this.$route.query.name
    },
    providerId() {
      return this.$route.query.nodeId
    }
  },
  mounted() {
    if (this.$route.query && this.$route.query.nodeId) {
      this.queryList()
    }
  },
  watch: {
    '$route.query.nodeId'() {
      this.queryList()
    }
  },
  methods: {
    search() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    successDialog() {
      this.dialogInfo.show = false
      this.queryList()
    },
    linkDetail(row) {
      // this.$router.push({ path: '' })
      this.$perHistory.push({
        key: this.$pathKeys.EngineerDetail,
        query: { id: row.id, providerId: row.providerId, userNo: row.userNo }
      })
    },
    archiveSuccess() {
      this.dialogArchive.engineerInfo = null
      this.dialogArchive.show = false
      this.queryList()
    },
    queryList() {
      if (this.providerId) {
        this.tableLoading = true
        ApiEngineer.engineerList({ ...this.listQuery, providerId: this.providerId })
          .then((res) => {
            this.$log(res)
            this.total = res.total
            this.tableLoading = false
            this.list = res.result
          })
          .catch((err) => {
            this.tableLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    //工程师备案
    engineerArchive(row) {
      this.dialogArchive.engineerInfo = row
      this.dialogArchive.show = true
    },
    /**
     * @author: huimingchen, 2020-05-12
     * des: 添加工程师
     */
    addEngineer() {
      this.$log('点击添加工程师')
      this.dialogInfo.engineerInfo = { providerId: this.providerId }
      this.dialogInfo.isEdit = false
      this.dialogInfo.show = true
    },
    /**
     * @author: huimingchen, 2020-05-12
     * des: 编辑工程师
     */
    edit(row) {
      this.dialogInfo.engineerInfo = row
      this.dialogInfo.isEdit = true
      this.dialogInfo.show = true
    },
    /**
     * @author: huimingchen, 2020-05-12
     * des: 删除工程师
     */
    deleteRow(row) {
      this.$log('删除工程师', row)
      let tipStr = '是否确定删除工程师' + row.name
      this.$confirm(tipStr, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.loading = true
          ApiEngineer.engineerDelete({ id: row.id })
            .then(() => {
              this.$message.success('删除成功')
              this.queryList()
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        })
        .catch(() => {})
    },
    sureBatchUpload() {
      if (this.batchFile) {
        this.batchDialogInfo.loading = true
        ApiEngineer.batchEngineerAdd({ file: this.batchFile }, { contentType: XhrContentTypes.form })
          .then(() => {
            this.batchDialogInfo.loading = false
            this.$message.success('添加成功')
            this.batchDialogInfo.show = false
            this.batchFile = ''
            this.queryList()
          })
          .catch((err) => {
            this.$log.error(err)
            this.batchDialogInfo.loading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      } else {
        this.$message.error('请选择文件')
      }
    },
    nodeChange(node) {
      const current = this.$router.currentRoute
      //其实只要两个参数  path 和 query
      const targetPage = {
        path: current.path,
        query: Object.assign({ ...current.query }, { nodeId: node.id, name: node.name })
      }
      if (this.$route.query.nodeId !== node.id) {
        this.$router.replace(targetPage)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.engineer-page {
  padding: 0;
  overflow: hidden;
  .org-station-select {
    border-right: 1px solid #ccc;
    float: left;
    width: 260px;
    height: calc(100vh - 58px);
    overflow-y: auto;
  }
  .page-content {
    position: relative;
    margin-left: 260px;
    height: calc(100vh - 58px);
    overflow-y: auto;
    .title-line {
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ccc;
      .title {
        font-size: 16px;
        font-weight: bold;
        color: #666;
      }
    }
    .filter-line {
      padding: 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .batch-box {
        min-width: 180px;
      }
      .filter-box {
        text-align: right;
        .filter-key {
          width: 160px;
          padding-right: 10px;
        }
        display: flex;
      }
    }
    .table-box {
      padding: 0 20px;
    }
  }
}
</style>
