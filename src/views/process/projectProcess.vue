<template>
  <div class="app-container main-page project-process-page">
    <process-manager-menu active-key="project" class="process-page-content">
      <div class="title-line">
        <span class="title">工程单项目类型</span>
        <el-button type="text" icon="el-icon-refresh-left" @click="onFresh">刷新</el-button>
      </div>
      <elf-table
        :column-rules="tableRules"
        :data="list"
        bold-head
        align="left"
        class="page-table"
        :loading="pageLoading"
      >
        <template slot="operation" slot-scope="scope">
          <el-button type="text" @click="tapEdit(scope.row)">编辑</el-button>
        </template>
      </elf-table>
    </process-manager-menu>
  </div>
</template>

<script>
import ProcessManagerMenu from './components/processManagerMenu'
import ElfTable from '../../components/elfTable/index'
import ApiFoundation from '@/apis/foundation'
import { DictTypeList } from '../../config/enums'

const tableRules = [{ label: '项目名称', prop: 'value' }, { label: '操作', prop: 'operation', slot: true }]

export default {
  name: 'projectProcess',
  components: { ElfTable, ProcessManagerMenu },
  data() {
    return {
      list: [],
      pageLoading: false,
      tableRules
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    onFresh() {
      this.queryList()
    },
    tapEdit(row) {
      this.$perHistory.push({ key: this.$pathKeys.ProjectSOP, query: { code: row.code } })
    },
    queryList() {
      //请求数据
      this.pageLoading = true
      ApiFoundation.dictListType({ type: DictTypeList.OutsourcerScopeType })
        .then((res) => {
          this.pageLoading = false
          this.list = res.result
          this.$log(res)
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style scoped lang="scss">
.project-process-page {
  padding: 0;
  .process-page-content {
    .title-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 5px 0;
      .title {
        font-size: 16px;
        font-weight: bold;
      }
    }
    .page-table {
      padding: 10px 0;
    }
  }
}
</style>
