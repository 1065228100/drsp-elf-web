<template>
  <div class="app-container main-page personnel-page contentSetting">
    <OrgTree ref="orgTree" @selectOrg="selectOrg" placeholder="站点名称"></OrgTree>
    <div class="page-content">
      <PageTitle :title="`全部员工（${listQuery.total}）`" />
      <div class="page-table">
        <div class="table-box filter-line-form">
          <form-content class="es-common-search-form-content" ref="searchData" type="search" :formTitle="searchTitle"
            :formData="listQuery" formLabelWidth="80px">
            <el-button :disabled="tableLoading" size="small" @click="search()" type="primary">查询</el-button>
            <el-button :disabled="tableLoading" size="small" @click="reset()">重置</el-button>
          </form-content>
          <div class="fec" style="padding-bottom:10px;">
            <span style="padding-right: 10px;">包含辖内</span>
            <el-switch :disabled="tableLoading" v-model="listQuery.includeChildAll" @change="search()" />
          </div>
          <elf-table ref="tableData" align="left" :data="list" :column-rules="tableRules" bold-head
            :loading="tableLoading" settingHeader>
            <template slot-scope="{row}" slot="roleNames">
              {{ (row.roleNames && row.roleNames.length > 0) ? row.roleNames.join(',') : '--' }}
            </template>
            <template slot-scope="{row}" slot="verified">
              <el-tag v-if="row.verified">已认证</el-tag>
              <el-tag type="warning" v-else>未认证</el-tag>
            </template>
            <template slot-scope="scope" slot="operations">
              <MenuAction :scope="scope" :menu="menuList" @info="viewDetail(scope)" />
            </template>
          </elf-table>
          <pagination :total="listQuery.total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize"
            @pageChange="queryList" padding="20px 20px 0 20px" />
        </div>
      </div>
    </div>
    <el-dialog :visible.sync="dialogInfo.show" :title="dialogInfo.isEdit ? '编辑成员' : '添加成员'" width="500px"
      custom-class="contentSettingDialog" :close-on-click-modal="false">
      <personnel-add-edit ref="personnelAddEdit" @success="successAddEdit" v-if="dialogInfo.show"
        :dialog-info="dialogInfo" @cancel="dialogInfo.show = false" />
    </el-dialog>
  </div>
</template>

<script>
import OrgTree from "../../components/orgTree/childTreeIndex"
import PageTitle from '@/components/pageTitle'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/contentSettingStyle'
import PersonnelAddEdit from './components/personnelAddEdit'
import ApiProvider from '@/apis/provider'
import MenuAction from "@/components/menuAction"
import { personnelSearchTitle, personnelTableTitle } from "./formdes"

export default {
  name: 'personnel',
  components: { OrgTree, MenuAction, PageTitle, PersonnelAddEdit, Pagination, ElfTable },
  data() {
    return {
      tableRules: personnelTableTitle,
      tableLoading: false,
      list: [],
      dialogInfo: {
        isEdit: false,
        show: false,
        personnelInfo: null
      },
      searchTitle: personnelSearchTitle,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        id: '',
        userName: '',
        includeChildAll: true
      },
      menuList: [
        { label: '员工信息', elIcon: 'user', eventName: 'info', permission: 'accoutInfo' }
      ]
    }
  },
  computed: {
    currentOrgId() {
      return this.$route.query.nodeId
    },
    currentUserNo() {
      return this.$store.getters.userNo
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
    //重置
    reset() {
      this.listQuery.userName = ''
      this.search()
    },
    queryList() {
      this.tableLoading = true
      ApiProvider.employeeList(this.listQuery)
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
    successAddEdit() {
      this.dialogInfo.show = false
      this.queryList()
    },
    //点击删除
    tapDelete(row) {
      this.$msgbox({
        title: '提示',
        message: '确定删除该员工么?',
        confirmButtonText: '确定删除',
        showCancelButton: true,
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.tableLoading = true
          ApiProvider.providerEmployeeDelete({ userNo: row.userNo })
            .then(() => {
              this.$message.success('删除成功')
              this.queryList()
            })
            .catch((err) => {
              this.tableLoading = false
              this.$message.error(err.errMsg || '删除失败')
            })
        })
        .catch(() => { })
    },
    /**
     * @author: huimingchen, 2020-05-14
     * des: 点击添加成员
     */
    tapAddPersonnel() {
      this.dialogInfo.isEdit = false
      this.dialogInfo.personnelInfo = null
      this.dialogInfo.show = true
      setTimeout(() => {
        this.$refs.personnelAddEdit.$refs.personnelForm.clearValidate()
      })
    },
    tapEditRow(row) {
      this.dialogInfo.isEdit = true
      this.dialogInfo.personnelInfo = row
      this.dialogInfo.show = true
      setTimeout(() => {
        this.$refs.personnelAddEdit.$refs.personnelForm.clearValidate()
      })
    },
    nodeChange(node) {
      const current = this.$router.currentRoute
      this.listQuery.pageNo = 1;
      const targetPage = {
        path: current.path,
        query: Object.assign({ ...current.query }, { nodeId: node.id, name: node.name })
      }
      if (this.$route.query.nodeId !== node.id) {
        this.$router.replace(targetPage)
      }
    },
    viewDetail(scope) {
      localStorage.setItem('personnelDetail', JSON.stringify(scope.row))
      this.$router.push('/user/personnelDetail?id=' + scope.row.userNo)
    }
  }
}
</script>

<style scoped lang="scss">
.personnel-page {
  padding: 0;
  overflow: hidden;
  display: flex;

  // .org-station-select {
  //   height: calc(100vh - 58px);
  //   overflow-y: auto;
  // }

  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;

    .title-line {
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ddd;

      .title {
        font-size: 17px;
        font-weight: bold;
      }
    }
  }
}
</style>
