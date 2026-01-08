<template>
  <div class="app-container provider-archive-list main-page">
    <div class="org-station-select">
      <org-stations @node-change="nodeChange" section-title="组织架构"/>
    </div>
    <div class="page-content">
      <div class="title-line">
        <div class="title">{{ currentOrgName }}</div>
      </div>
      <div class="page-table">
        <elf-table :column-rules="tableRules" :data="list" align="left" :loading="loading">
          <template slot="avatar" slot-scope="{ cell }">
            <el-image
              :src="cell"
              fit="cover"
              style="height: 60px; width: 60px; border-radius: 30px"
            />
          </template>
          <template slot="status">
            <el-tag size="small" type="success">审核通过</el-tag>
          </template>
        </elf-table>
        <!-- <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
        />-->
        <page
          @pageChange="pageChange"
          @pageSizeChange="pageSizeChange"
          :currentPage="listQuery.pageNo"
          :pageSize="listQuery.pageSize"
          :totalSize="total"
          :pageSizes="[10, 20, 30, 40, 50, 100]"
        ></page>
      </div>
    </div>
  </div>
</template>

<script>
import OrgStations from '../../components/business/orgStations'
import ElfTable from '../../components/elfTable/index'
import ApiExternal from './../../apis/external'
import AddArchive from './components/addArchive'
import Pagination from '../../components/pagination/index'

const tableRules = [
  { label: '头像', prop: 'avatar', slot: true },
  { label: '工程师', prop: 'name' },
  { label: '手机号', prop: 'phone' },
  { label: '关联机构', prop: 'orgName' },
  { label: '审核状态', prop: 'status', slot: true }
]

export default {
  name: 'engineerArchiveList',
  components: { Pagination, AddArchive, ElfTable, OrgStations },
  data() {
    return {
      tableRules,
      total: 0,
      list: [],
      loading: false,
      listQuery: { status: '', pageNo: 1, pageSize: 10 }
    }
  },
  computed: {
    currentOrgName() {
      return this.$route.query.name
    },
    currentOrgId() {
      return this.$route.query.nodeId
    }
  },
  watch: {
    '$route.query.nodeId'() {
      this.queryList()
    }
  },
  mounted() {
    if (this.currentOrgId) {
      this.queryList()
    }
  },
  methods: {
    queryList() {
      this.loading = true
      ApiExternal.engineerArchivePageList({ ...this.listQuery, providerId: this.currentOrgId })
        .then((res) => {
          this.loading = false
          this.list = res.result || []
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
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
    // 分页——当前页数变换
    pageChange(page) {
      this.pageInfo.pageNo = page
      this.queryList()
    },
    pageSizeChange(page) {
      this.pageInfo.pageNo = 1
      this.pageInfo.pageSize = page
      this.queryList()
    },
  }
}
</script>

<style scoped lang="scss">
.provider-archive-list {
  padding: 10px;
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
      padding: 10px 40px 10px 25px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ddd;
      .title {
        font-size: 17px;
        font-weight: bold;
      }
    }
    .page-table {
      .filter-line-container {
        padding: 0 30px 20px;
      }
    }
  }
}
</style>
