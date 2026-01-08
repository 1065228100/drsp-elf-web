<!--客户开票资料-->
<template>
  <div class="app-container main-page order-page contentSetting ReceiptManagement">
    <div style="display: flex">
      <div class="right">
        <!-- 标题 -->
        <PageTitle :title="`我的开票单位（${total}）`">
          <el-button type="primary" size="mini" @click="openAddDialog" v-hasPermission="'add'">新增</el-button>
        </PageTitle>

        <el-divider></el-divider>
        <div class="flex-space-between">
          <el-form size="mini" :inline="true" :model="listQuery" class="form-inline">
            <el-form-item label="">
              <el-input v-model="listQuery.invoiceTitle" clearable placeholder="请输入发票抬头"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="onReset">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
        </div>

        <!-- 表格 -->
        <el-table :data="list" v-loading="tableLoading" size="mini" style="width: 100%">
          <!-- 序号列 -->
          <el-table-column type="index" label="编号" width="100" />

          <el-table-column prop="invoiceTitle" label="开票单位全称" min-width="180" show-overflow-tooltip />
          <el-table-column prop="taxNumber" label="税号" min-width="180" show-overflow-tooltip />
          <el-table-column prop="bankName" label="开户银行" min-width="180" show-overflow-tooltip />
          <el-table-column prop="bankAccount" label="开户账号" min-width="180" show-overflow-tooltip />
          <el-table-column prop="address" label="地址" min-width="180" show-overflow-tooltip />
          <el-table-column prop="tel" label="电话" min-width="180" show-overflow-tooltip />
          <el-table-column prop="memo" label="备注" min-width="180" show-overflow-tooltip />
          <el-table-column
            prop="createTime"
            label="创建时间"
            min-width="180"
            show-overflow-tooltip
            :formatter="formatter"
          />
          <el-table-column prop="creatorName" label="创建人" min-width="180" show-overflow-tooltip />
          <!-- 操作列 -->
          <el-table-column label="操作" min-width="80" fixed="right" align="center">
            <template slot-scope="scope">
              <MenuAction
                :scope="scope"
                :menu="menuList"
                @details="openEditDialog(scope.row)"
                @delete="handleDelete(scope.row)"
              />
            </template>
          </el-table-column>
        </el-table>
        <!-- 表格-->
        <!-- 分页 -->
        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
        <!-- 分页 -->
      </div>
    </div>
    <!--  -->

    <!-- 导出弹窗 -->
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="onReset">
      <el-form style="width: 80%" size="small" :model="listQuery" label-width="120px">
        <el-form-item label="发票抬头：">
          <el-input v-model="listQuery.invoiceTitle" clearable placeholder="请输入发票抬头"></el-input>
        </el-form-item>
        <el-form-item label="纳税人识别号：">
          <el-input v-model="listQuery.taxNumber" clearable placeholder="请输入纳税人识别号"></el-input>
        </el-form-item>
        <el-form-item label="开户银行：">
          <el-input v-model="listQuery.bankName" clearable placeholder="请输入开户银行"></el-input>
        </el-form-item>
        <el-form-item label="银行账号：">
          <el-input v-model="listQuery.bankAccount" clearable placeholder="请输入银行账号"></el-input>
        </el-form-item>
      </el-form>
    </FilterDrawer>
    <MyInvoiceDialog :visible.sync="dialogVisible" :isEdit="isEdit" :editData="editData" @success="onDialogSuccess" />
  </div>
</template>

<script>
import PageTitle from '@/components/pageTitle'
import { customerInvoicePage, customerInvoiceDelete } from '@/apis/settlementCenter'
import Pagination from '@/components/pagination/contentSettingStyle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import MenuAction from '@/components/menuAction'
import ApiUser from '@/apis/user'
import MyInvoiceDialog from './components/MyInvoiceDialog.vue'
import downLoadFile from '@/utils/downLoadFile'
import dayjs from 'dayjs'
export default {
  name: 'MyInvoiceUnits',
  components: {
    AdvancedFilter,
    FilterDrawer,
    MenuAction,
    Pagination,
    PageTitle,
    MyInvoiceDialog
  },
  props: {},
  data() {
    return {
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        invoiceTitle: '',
        taxNumber: '',
        bankName: '',
        bankAccount: '',
        mine: true
      },
      customerId: '',
      isShowMoreSearch: false,

      list: [],
      menuList: [
        { label: '编辑', elIcon: 'info', eventName: 'details', permission: 'edit' },

        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      tableLoading: false,
      userOrgId: '', // 用户机构id
      dialogVisible: false,
      isEdit: false,
      editData: {},
      sortProp: 'tenantName', // 默认排序字段
      sortOrder: '', // ASC 或 DESC,
      uploadVisible: false,
      treeData: []
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getUserInfo()
  },
  filters: {
    // // 时间格式化
    // formatDateFilter(val) {
    //   return val ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--'
    // }
  },
  activated() {
    this.queryList()
  },
  methods: {
    // 导出
    async exportExcel() {
      const url = `/api/drsp_elf/invoice/export`
      const str = `客户开票资料表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery,
        customTenantId: this.customerId,
        customTenantOrder: this.sortOrder // 排序方式 ASC/DESC
      })
    },

    openAddDialog() {
      this.isEdit = false
      this.editData = {}
      this.dialogVisible = true
    },
    openEditDialog(row) {
      this.isEdit = true
      this.editData = { ...row }
      this.dialogVisible = true
    },
    onDialogSuccess() {
      this.queryList()
    },
    // 获取客户开票资料列表
    async queryList() {
      try {
        this.tableLoading = true
        const { result, total } = await customerInvoicePage({
          ...this.listQuery,
          customTenantOrder: this.sortOrder // 排序方式 ASC/DESC
        })
        this.list = result || []
        this.total = total || 0
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 删除
    async handleDelete(row) {
      try {
        await this.$esConfirm({ content: `确定删除？` })
        await customerInvoiceDelete(row.id)
        this.$message.success('删除成功')
        // 检查当前页是否是最后一页，且数据删除后当前页没有数据时，自动调整到上一页
        if (this.list.length === 1 && this.listQuery.pageNo > 1) {
          this.listQuery.pageNo-- // 当前页只有一条数据时删除后，跳转到上一页
        }
        this.queryList()
      } catch (error) {
        // this.$confirm(error.errMsg, '删除开票资料', {
        //   confirmButtonText: '确定',
        //   cancelButtonText: '取消',
        //   type: 'warning'
        // })
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 详情
    handleDetails(row) {
      this.$perHistory.push({ key: this.$pathKeys.ReceiptManagementDetails, query: { receiptId: row.id } })
    },
    // 重置
    onReset() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        invoiceTitle: '',
        taxNumber: '',
        bankName: '',
        bankAccount: '',
        mine: true
      }
      this.queryList()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },

    // 切换更多搜索
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    // 获取用户信息
    async getUserInfo() {
      try {
        const { orgId } = await ApiUser.userInfo()

        this.userOrgId = orgId
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    formatter(row, column) {
      return row.createTime ? dayjs(+row.createTime).format('YYYY-MM-DD HH:mm:ss') : '--'
    }
  }
}
</script>

<style scoped lang="less">
.ReceiptManagement {
  padding: 0;
  .right {
    // 文字不换行
    white-space: nowrap;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    padding: 20px;
    overflow-y: auto;

    .title-content {
      font-weight: 700;
      margin-right: 20px;
      font-size: 18px;
    }
  }
}
/deep/ .el-divider--horizontal {
  margin: 10px 0;
}
.amountColor {
  color: #ff6600;
}
</style>
