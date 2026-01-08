<!--
 * @Author: JPF
 * @Date: 2024-11-15 12:46:52
 * @LastEditors: git config user.name 
 * @LastEditTime: 2024-11-25 09:51:05
 * @Description: 产值收款单列表
-->
<template>
  <div class="app-container main-page order-page contentSetting ReceiptManagement">
    <div style="display: flex">
      <!-- 左侧树 -->
      <OrgCustomerTree @selectOrg="selectOrg" @selectCustomer="selectCustomer" />
      <!-- 左侧树 -->

      <div class="right">
        <div class="flex-space-between">
          <div class="flex-start-center">
            <span class="title-content"> 产值收款单列表</span>
            <el-radio-group style="white-space: nowrap" v-model="listQuery.stStatus" size="small" @change="onSearch">
              <el-radio-button v-for="item in items" :key="item.label" :label="item.value">{{
                item.text
              }}</el-radio-button>
            </el-radio-group>
          </div>
          <div class="btn">
            <el-button v-hasPermission="'export'" type="primary" size="mini" @click="exportExcel">导出</el-button>
            <el-button v-hasPermission="'add'" type="primary" size="mini" @click="openDialog">新建对账单</el-button>
          </div>
        </div>
        <el-divider></el-divider>
        <div class="flex-space-between">
          <el-form size="mini" :inline="true" :model="listQuery" class="form-inline">
            <el-form-item label="">
              <el-input v-model.trim="listQuery.receiptNo" placeholder="请输入收款单编号"></el-input>
            </el-form-item>
            <el-form-item label="">
              <el-input v-model="listQuery.receiptTitle" placeholder="请输入收款标题"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="onReset">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
          <div class="fec" style="padding-bottom: 10px">
            <span style="padding-right: 10px">包含辖内</span>
            <el-switch style="padding-right: 10px" v-model="listQuery.includeChildAll" @change="onSearch" />
          </div>
        </div>

        <!-- 表格 -->
        <elf-table
          :column-rules="tableRules"
          isSort
          serialLabel="编号"
          :loading="tableLoading"
          bold-head
          :data="list"
          align="left"
          settingHeader
          defaultDisplay="receiptNo"
        >
          <template slot="receiptNo" slot-scope="{ row }">
            <el-button @click="handleDetails(row)" type="text">{{ row.receiptNo }}</el-button>
          </template>

          <template slot="amountCollected" slot-scope="scope">
            <span class="amountColor"> {{ scope.row.amountCollected || 0 }}</span>
          </template>
          <template slot="statusDesc" slot-scope="scope">
            <receipt-tag :status="scope.row.statusDesc" />
          </template>
          <template slot="operation" slot-scope="scope">
            <MenuAction
              :scope="scope"
              :menu="menuList"
              @details="handleDetails(scope.row)"
              @delete="handleDelete(scope.row)"
            ></MenuAction>
          </template>
        </elf-table>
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
    <ReceiptDialog
      v-if="isDialogVisible"
      ref="receiptDialog"
      :visible.sync="isDialogVisible"
      @success="addReceiptManagement"
    />
    <!-- 导出弹窗 -->
    <ExportDialog ref="exportDialog"></ExportDialog>
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="onReset">
      <el-form style="width: 80%" size="small" :model="listQuery" label-width="120px">
        <el-form-item label="收款标题：">
          <el-input v-model="listQuery.receiptTitle" placeholder="请输入收款标题"></el-input>
        </el-form-item>
        <el-form-item label="收款类型：">
          <el-select v-model="listQuery.receiptType" placeholder="请选择收款类型" clearable>
            <el-option label="维修工程类" value="REPAIR_PROJECT"></el-option>
            <el-option label="巡检任务类" value="INSPECT"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="收款单编号：">
          <el-input v-model.trim="listQuery.receiptNo" placeholder="请输入收款单编号"></el-input>
        </el-form-item>
        <!-- <el-form-item label="创建人员：">
          <el-input v-model="listQuery.creator" placeholder="请输入创建人员"></el-input>
        </el-form-item> -->
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import downLoadFile from '@/utils/downLoadFile'
import ExportDialog from '@/views/order/components/exportDialog.vue'

import ReceiptDialog from './components/ReceiptDialog.vue'
import { settlementReceiptCreate, settlementReceiptPage, settlementReceiptDelete } from '@/apis/settlementCenter'
import Pagination from '@/components/pagination/contentSettingStyle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { tableRules } from '@/views/CollectionCenter/components/formdes.js'
import ElfTable from '@/components/elfTable'
import MenuAction from '@/components/menuAction'
import ReceiptTag from './components/ReceiptTag.vue'
import ApiUser from '@/apis/user'

export default {
  name: 'ReceiptManagement',
  components: {
    OrgCustomerTree,
    AdvancedFilter,
    FilterDrawer,
    ElfTable,
    MenuAction,
    Pagination,
    ReceiptDialog,
    ReceiptTag,
    ExportDialog
  },
  props: {},
  data() {
    return {
      tableRules,
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        stStatus: '',
        includeChildAll: true,
        queryFrameworkType: 2,
        receiptType: ''
      },
      providerId: '',
      customerId: '',
      isShowMoreSearch: false,
      items: [
        { value: '', text: '全部' },
        { value: 0, text: '待对账' },
        { value: 1, text: '待审定' },
        { value: 2, text: '待开票' },
        { value: 3, text: '待付款' },
        { value: 4, text: '已收款' }
      ],
      list: [],
      menuList: [
        { label: '详情', elIcon: 'info', eventName: 'details' },

        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      tableLoading: false,
      isDialogVisible: false,
      userOrgId: '', // 用户机构id
      queryFrameworkType: 1
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getUserInfo()
  },
  filters: {
    // 时间格式化
    formatDateFilter(val) {
      return val ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--'
    }
  },
  activated() {
    this.queryList()
  },
  methods: {
    // 导出
    async exportExcel() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/settlement/receipt/page/export',
        name: '产值收款单列表.xlsx',
        params: {
          ...this.listQuery,
          providerId: this.providerId,
          customerId: this.customerId,
          queryFrameworkType: this.queryFrameworkType
        }
      })
    },
    //新建收款单
    async addReceiptManagement(from) {
      console.log('新建收款单', from)
      try {
        await settlementReceiptCreate(from)
        this.isDialogVisible = false
        // this.$refs.receiptDialog.$refs.form.resetFields()
        this.$message.success('新建收款单成功')
        this.onSearch()
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    openDialog() {
      this.isDialogVisible = true
    },
    // 获取收款单列表
    async queryList() {
      if (!this.providerId && !this.customerId) {
        return
      }
      try {
        this.tableLoading = true
        const { result, total } = await settlementReceiptPage({
          ...this.listQuery,
          providerId: this.providerId,
          customerId: this.customerId,
          queryFrameworkType: this.queryFrameworkType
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
      if (row.status !== 0) {
        return this.$message.error('只有待对账状态才能删除')
      }
      try {
        await this.$esConfirm({ content: `确定删除？` })
        await settlementReceiptDelete(row.id)
        this.$message.success('删除成功')
        // 检查当前页是否是最后一页，且数据删除后当前页没有数据时，自动调整到上一页
        if (this.list.length === 1 && this.listQuery.pageNo > 1) {
          this.listQuery.pageNo-- // 当前页只有一条数据时删除后，跳转到上一页
        }
        this.queryList()
      } catch (error) {
        this.$confirm(err.errMsg, '删除收款单', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        // error.errMsg && this.$message.error(error.errMsg)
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
        stStatus: '',
        includeChildAll: true,
        queryFrameworkType: 2,
        receiptType: ''
      }
      this.queryList()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    // 切换站点
    async selectOrg(e) {
      console.log('切换站点', e)
      this.providerId = e.id
      this.customerId = ''
      this.queryFrameworkType = 1
      this.onSearch()
    },
    // 网点切换事件
    async selectCustomer(e) {
      console.log('网点切换事件', e)
      this.providerId = this.userOrgId
      this.customerId = e.id
      this.queryFrameworkType = 2
      // console.log(this.$store)
      this.onSearch()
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
