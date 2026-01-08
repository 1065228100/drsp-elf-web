<template>
  <div>
    <backToLastPage ref="backToLastPage" title="员工列表" :lastPageUrl="backUrl" />
    <div class="app-container main-page PersonnelDetail contentSetting" v-loading="pageLoading">
      <div class="container">
        <el-descriptions title="员工基本信息" :column="3" border>
          <el-descriptions-item label="姓名">{{ personnelDetail.name }}</el-descriptions-item>
          <el-descriptions-item label="性别">{{ personnelDetail.sex }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ personnelDetail.phone }}</el-descriptions-item>
          <el-descriptions-item label="实名状态">
            <el-tag v-if="personnelDetail.verified">已认证</el-tag>
            <el-tag type="warning" v-else>未认证</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="角色">{{ personnelDetail.roleNameStr }}</el-descriptions-item>
          <el-descriptions-item label="所属服务站点">{{ personnelDetail.providerName }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <div class="container" v-if="personnelDetail.verified">
        <PageTitle :title="`备案记录`">
          <el-button type="primary" size="small" @click="openEngineerApprove">添加备案申请</el-button>
        </PageTitle>
        <div class="table-box filter-line-form">
          <form-content
            class="es-common-search-form-content"
            ref="searchData"
            type="search"
            :formTitle="searchTitle"
            :formData="listQuery"
            formLabelWidth="80px"
          >
            <el-button :disabled="tableLoading" size="small" @click="search()" type="primary">查询</el-button>
            <el-button :disabled="tableLoading" size="small" @click="reset()">重置</el-button>
          </form-content>
          <elf-table
            ref="tableData"
            align="left"
            :data="list"
            :column-rules="tableRules"
            bold-head
            :loading="tableLoading"
            settingHeader
          >
            <template slot-scope="{ row }" slot="status">
              <el-tag v-if="row.status === 'READY_APPROVE'" type="warning">待审核</el-tag>
              <el-tag v-else-if="row.status === 'PASS'" type="success">审核通过</el-tag>
              <el-tag v-else-if="row.status === 'REJECT'" type="danger">审核拒绝</el-tag>
              <el-tag v-else-if="row.status === 'DEFAULT'" type="info">未备案</el-tag>
              <span v-else>--</span>
            </template>
          </elf-table>
          <Pagination
            :total="listQuery.total"
            :pageNo.sync="listQuery.pageNo"
            :pageSize.sync="listQuery.pageSize"
            @pageChange="queryList"
            padding="20px 20px 0 20px"
          />
        </div>
      </div>
      <!-- 添加备案申请 -->
      <el-dialog
        title="添加备案申请"
        :visible.sync="showApprove"
        width="1000px"
        custom-class="contentSettingDialog"
        :close-on-click-modal="false"
      >
        <EngineerApprove
          :user-no="listQuery.userId"
          :engineer-name="personnelDetail.name"
          :provider-id="listQuery.orgId"
          :able-client-list="ableClientList"
          @cancel="showApprove = false"
          @success="successBack"
        />
      </el-dialog>
    </div>
  </div>
</template>

<script>
import backToLastPage from '@/components/backToLastPage/index'
import PageTitle from '@/components/pageTitle'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/contentSettingStyle'
import EngineerApprove from './components/engineerApprove'
import ApiProvider from '@/apis/provider'
import { personnelDetailSearchTitle, personnelDetailtableTitle } from './formdes'
export default {
  name: 'PersonnelDetail',
  components: { backToLastPage, PageTitle, ElfTable, Pagination, EngineerApprove },
  data() {
    return {
      tableLoading: false,
      pageLoading: false,
      backUrl: '/user/personnel',
      personnelDetail: {},
      searchTitle: personnelDetailSearchTitle,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        userId: '',
        orgId: '',
        orgName: '',
        status: ''
      },
      tableRules: personnelDetailtableTitle,
      list: [],
      showApprove: false, //添加备案申请开关
      ableClientList: []
    }
  },
  created() {
    this.listQuery.userId = this.$route.query.id
    this.getPersonnelDetail()
  },
  methods: {
    //查询
    search() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    //重置
    reset() {
      this.listQuery.orgName = ''
      this.listQuery.status = ''
      this.search()
    },
    successBack() {
      this.showApprove = false
      this.getPersonnelDetail()
    },
    //获取员工详情
    async getPersonnelDetail() {
      this.pageLoading = true
      const data = await ApiProvider.employeeDetail(this.listQuery.userId)
      this.listQuery.orgId = data.providerId
      data.sex = data.sex === 0 ? '男' : '女'
      data.roleNameStr = data.roleNames.join('、')
      this.personnelDetail = data
      this.pageLoading = false
      this.queryList()
    },
    //获取备案记录列表
    async queryList() {
      try {
        this.tableLoading = true
        const res = await ApiProvider.getRecordApplyPage(this.listQuery)
        this.tableLoading = false
        this.list = res.result
        this.listQuery.total = res.total
      } catch (err) {
        this.tableLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },

    async openEngineerApprove() {
      let instance = this.$loading({
        text: '客户列表拉取中...',
        background: 'rgba(0, 0, 0, 0.2)'
      })
      try {
        const response = await ApiProvider.getRecordApplyEmployee(this.listQuery.userId)
        this.ableClientList = response || []
        this.showApprove = true
        instance.close()
      } catch (error) {
        instance.close()
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.PersonnelDetail {
  .container {
    padding: 16px;
    box-sizing: border-box;
    background-color: #fff;
    margin-top: 16px;
    border-radius: 8px;
  }
}

.main-page {
  background-color: transparent;
  padding-top: 0;
}

/deep/ .el-descriptions__header {
  margin-bottom: 10px;
}
</style>
