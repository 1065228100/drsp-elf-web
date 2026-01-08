<template>
  <div class="app-container main-page monitor-template-page contentSetting">
    <div class="filter-line-container">
      <el-form size="small" :inline="true">
        <el-form-item label="工单任务：">
          <el-input size="small" v-model="queryForm.name" clearable placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item>
          <el-button style="vertical-align: middle" size="small" type="primary" @click="handleSearch">查询</el-button>
        </el-form-item>
        <el-form-item>
          <el-button style="vertical-align: middle" size="small"  @click="queryForm = {}">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="filter-line-container">
      <el-form size="small" :inline="true">
        <el-form-item>
          <el-button style="vertical-align: middle" size="small" type="primary" @click="handleAdd">新增</el-button>
        </el-form-item>
        <el-form-item>
          <el-button style="vertical-align: middle" size="small" type="primary" @click="batchDelete">批量删除</el-button>
        </el-form-item>
      </el-form>
    </div>

    <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left" :selection="true"
      ref="elf-table" @selection-change="selectionChange">
      <template slot="operation" slot-scope="scope">
        <el-button type="text" @click="handleEdit(scope.row)">编辑</el-button>
        <el-button type="text" @click="handleDelete(scope.row)">删除</el-button>
      </template>
    </elf-table>

    <pagination :total="templateListTotal" :pageNo.sync="pageNo" :pageSize.sync="pageSize" @pageChange="queryItemList" />
    <operData ref="operData" @onSuccessQuery="onSuccessQuery" />
  </div>
</template>

<script>
import ElfTable from '@/components/elfTable'
import ApiEngineering from '@/apis/engineering'
import utils from '@/utils'
import Pagination from '@/components/pagination/contentSettingStyle'
import operData from './components/operData'

const tableRules = [
  { label: '名称', prop: 'name' },
  { label: '描述', prop: 'memo' },
  { label: '操作', prop: 'operation', slot: true }
]

export default {
  components: { ElfTable, Pagination, operData },
  data() {
    return {
      tableRules,
      tableLoading: false,
      list: [],
      pageNo: 1,
      pageSize: 10,
      templateListTotal: 0,
      operatingRow: {},
      editDialogVisible: false,
      editInput: '',
      createDialogVisible: false,
      createInput: '',
      dialogCopy: {
        show: false,
        maintainTemplateId: '',
        maintainTemplateName: '',
        originTemplateName: ''
      },
      queryForm: {},
      selectRows: []
    }
  },
  mounted() {
    this.queryItemList()
  },
  methods: {
    handleAdd() {
      this.$refs.operData.initData(0, {})
    },
    handleEdit(row) {
      this.$refs.operData.initData(1, JSON.parse(JSON.stringify(row)))
    },
    handleSearch() {
      this.pageNo = 1
      this.queryItemList()
    },
    batchDelete() {
      if (this.selectRows.length == 0) {
        this.$message.error('请选择至少一条数据！')
        return
      }
      let names = this.selectRows
        .map((x) => {
          return x.name
        })
        .join('，')
      this.$confirm(`此操作将永久删除“${names}”, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        let ids = this.selectRows
          .map((x) => {
            return x.id
          })
          .join(',')
        ApiEngineering.engineeringTaskTypeDeleteBatch({ ids: ids })
          .then((res) => {
            this.$message.success('批量删除成功')
            this.queryItemList()
            this.selectRows = []
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      })
    },
    selectionChange(rows) {
      this.selectRows = rows
    },
    queryItemList() {
      this.pageLoading = true
      ApiEngineering.engineeringTaskTypePage({ pageNo: this.pageNo, pageSize: this.pageSize, ...this.queryForm })
        .then((res) => {
          this.pageLoading = false
          this.list = res.result
          this.selectRows = []
          this.templateListTotal = res.total
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    onSuccessQuery() {
      this.pageNo = 1
      this.queryItemList()
    },
    handleDelete(row) {
      this.$confirm(`此操作将永久删除“${row.name}”, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ApiEngineering.engineeringTaskTypeDelete({ id: row.id })
          .then(() => {
            this.pageLoading = false
            this.$message.success('已删除')
            this.onSuccessQuery()
          })
          .catch((err) => {
            this.pageLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      })
    },
    handleCreateButtonClick() {
      this.createDialogVisible = true
      this.createInput = ''
    }
  }
}
</script>

<style lang="scss" scoped>
.monitor-template-page {
  .elf-table-box {
    padding: 0;
  }

  .footer {
    margin-top: 20px;
    text-align: right;
  }
}
</style>
