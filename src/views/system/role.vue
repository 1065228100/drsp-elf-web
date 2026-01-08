<template>
  <div class="app-container main-page contentSetting">
    <elf-table :column-rules="tableRules" :data="list" bold-head align="left" :loading="tableLoading"> </elf-table>
    <pagination :total="total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize" @pageChange="queryList" />
  </div>
</template>

<script>
import ElfTable from '../../components/elfTable/index'
import Utils from './../../utils'
import ApiPermission from '@/apis/permission'
import Pagination from '../../components/pagination/index'

const tableRules = [
  { label: '角色名称', prop: 'roleName' },
  { label: '角色说明', prop: 'desc', showOverflowTooltip: true },
  { label: '创建时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  { label: '最后修改时间', prop: 'modifyTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  { label: '操作', prop: 'operation', render: () => '——' }
]

export default {
  name: 'role',
  components: { Pagination, ElfTable },
  data() {
    return {
      tableRules,
      tableLoading: false,
      list: [],
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10
      }
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    queryList() {
      this.tableLoading = true
      ApiPermission.roleListOrg({ ...this.listQuery, orgId: this.$store.getters.orgId })
        .then((res) => {
          this.$log(res)
          this.tableLoading = false
          this.list = res.result
          this.total = res.total
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style scoped></style>
