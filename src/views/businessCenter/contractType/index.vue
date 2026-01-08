<!-- 合同类型 -->
<template>
  <div class="app-container main-page create-page">
    <pageTitle title="合同类型">
      <el-button type="primary" @click="openAddDialog">新增类型</el-button>
    </pageTitle>
    <el-divider></el-divider>

    <el-table :data="tableData" style="width: 100%" v-loading="loading">
      <el-table-column prop="contractTypeId" type="index" width="80" label="编号" />
      <el-table-column prop="contractTypeName" min-width="150" label="合同类型名称" />
      <el-table-column prop="direction" min-width="150" label="收支方向" />
      <el-table-column prop="departmentName" min-width="150" label="负责部门" />
      <el-table-column prop="remark" min-width="150" label="备注" :formatter="formatter" />
      <el-table-column prop="modifier" min-width="150" label="修改人" />
      <el-table-column prop="modifyTime" min-width="150" label="修改时间" :formatter="formatterDateTime" />
      <el-table-column prop="address" label="操作" width="100" fixed="right">
        <template slot-scope="scope">
          <MenuAction
            :scope="scope"
            :menu="menuList"
            @delete="handleDelete(scope.row)"
            @edit="handleEdit(scope.row)"
          ></MenuAction>
        </template>
      </el-table-column>
    </el-table>
    <!-- <pagination
      :total="total"
      :pageNo.sync="listQuery.pageNo"
      :pageSize.sync="listQuery.pageSize"
      @pageChange="queryList"
      padding="20px 20px 0 20px"
    /> -->

    <ContractTypeDialog :visible.sync="dialogVisible" :isEdit="isEdit" :editData="editData" @success="queryList" />
  </div>
</template>

<script>
import Pagination from '@/components/pagination/contentSettingStyle'
import ContractTypeDialog from './components/ContractTypeDialog.vue'
import pageTitle from '@/components/pageTitle/index.vue'
import MenuAction from '@/components/menuAction'
import { contractTypeList, contractTypeDelete } from '@/apis/settlementCenter'
import { formatter, formatterDateTime } from '@/utils/util'

export default {
  name: 'contractType',
  components: { pageTitle, MenuAction, Pagination, ContractTypeDialog },
  props: {},
  data() {
    return {
      loading: false,

      listQuery: {
        pageNo: 1,
        pageSize: 10
      },
      tableData: [],
      isEdit: false,
      menuList: [
        {
          label: '编辑',
          elIcon: 'edit',
          eventName: 'edit',
          permission: 'edit'
        },
        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      editData: {},
      dialogVisible: false,
      total: 0
    }
  },
  computed: {},
  watch: {},
  activated() {
    this.queryList()
  },
  methods: {
    openAddDialog() {
      this.dialogVisible = true
      this.isEdit = false
      this.editData = {}
    },

    async queryList() {
      try {
        this.loading = true
        const data = await contractTypeList()
        this.tableData = data
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    async handleDelete(row) {
      await this.$esConfirm({ content: `确定删除当前合同类型？` })
      try {
        await contractTypeDelete({
          contractTypeId: row.contractTypeId
        })
        this.queryList()
        this.$message.success('删除成功')
      } catch (error) {}
    },
    handleEdit(row) {
      this.editData = { ...row }
      this.isEdit = true
      this.dialogVisible = true
    },
    formatterDateTime,
    formatter
  }
}
</script>

<style scoped></style>
