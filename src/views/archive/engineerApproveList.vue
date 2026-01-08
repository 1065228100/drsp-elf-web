<template>
  <div class="app-container provider-archive-list main-page">
    <div class="org-station-select">
      <org-stations @node-change="nodeChange" section-title="组织架构" />
    </div>
    <div class="page-content">
      <div class="title-line">
        <div class="title">{{ currentOrgName }}</div>
      </div>
      <div class="page-table">
        <div class="filter-line-container">
          <el-form class="filter-line-form" size="small" inline>
            <el-form-item label="状态">
              <el-select v-model="listQuery.status" clearable>
                <el-option v-for="(item, index) in statusList" :key="index" :label="item.label" :value="item.val" />
              </el-select>
            </el-form-item>
            <el-form-item label="预约时间">
              <el-date-picker v-model="pickerDate" @change="changePickerDate" type="daterange" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="queryList">搜索</el-button>
            </el-form-item>
          </el-form>
        </div>
        <elf-table :column-rules="tableRules" :data="list" is-sort align="left">
          <template slot="status" slot-scope="{ cell }">
            <el-tag v-if="getStatus(cell)" size="small" :type="getStatus(cell).type">
              {{ getStatus(cell).label }}
            </el-tag>
          </template>
        </elf-table>
      </div>
    </div>
  </div>
</template>

<script>
import OrgStations from '../../components/business/orgStations'
import ElfTable from '../../components/elfTable/index'
import ApiExternal from './../../apis/external'
import Utils from './../../utils'
import AddArchive from './components/addArchive'

const statusList = [
  { label: '已预约', val: 0, type: 'primary' },
  { label: '已达到', val: 1, type: 'success' },
  { label: '已离开', val: 2, type: 'danger' }
]

const tableRules = [
  { label: '客户名称', prop: 'name' },
  { label: '联系人', prop: 'contact' },
  { label: '联系电话', prop: 'contactTel' },
  { label: '申请时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  {
    label: '审核状态',
    prop: 'status',
    slot: true
  }
]

export default {
  name: 'engineerApproveList',
  components: { AddArchive, ElfTable, OrgStations },
  data() {
    return {
      statusList,
      tableRules,
      list: [],
      pickerDate: [],
      loading: false,
      total: 0,
      listQuery: {
        pageNo: 1,
        size: 10,
        startDate: '',
        endDate: '',
        status: ''
      }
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
  mounted() {
    if (this.currentOrgId) {
      this.queryList()
    }
  },
  watch: {
    '$route.query.nodeId'() {
      this.queryList()
    }
  },
  methods: {
    changePickerDate(val) {
      if (val && val.length) {
        this.listQuery.startDate = val[0]
        this.listQuery.endDate = val[1]
      } else {
        this.listQuery.startDate = ''
        this.listQuery.endDate = ''
      }
    },
    queryList() {
      this.loading = true
      ApiExternal.engineerApproveRecordPage({ ...this.listQuery, providerId: this.currentOrgId })
        .then((res) => {
          this.loading = false
          this.list = res.result || []
          this.total = res.total || 0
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
    }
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
