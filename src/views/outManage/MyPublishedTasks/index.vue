<!-- 我的发布 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <OrgTree @selectOrg="selectOrg" placeholder="站点名称"></OrgTree>
      <div class="page-content">
        <PageTitle :title="`众包工单（${total}）`">
          <el-button size="small" type="primary" @click="exportData" v-hasPermission="'export'">导出</el-button>
          <el-button size="small" type="primary" @click="addTask" v-hasPermission="'addTask'">新建众包</el-button>
        </PageTitle>
        <!-- 高级筛选新样式 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <FormInput v-model="listQuery.name" placeholder="请输入众包名称关键字" />
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList()">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
          <div class="fec" style="padding-bottom: 10px">
            <span style="padding-right: 10px">包含辖内</span>

            <el-switch
              :disabled="tableLoading"
              style="padding-right: 10px"
              v-model="listQuery.includeChildAll"
              @change="onSearch"
            />
          </div>
        </div>
        <!-- 表格 -->
        <elf-table settingHeader :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left">
          <template slot="orderNo" slot-scope="scope">
            <el-button type="text" @click="onInfo(scope.row)">{{ scope.row.orderNo }}</el-button>
          </template>
          <template slot="statusDesc" slot-scope="scope">
            <FlowTag :status="scope.row.status" :typeList="crowdSourcingOrderStatusMap" />
          </template>
          <template slot="operation" slot-scope="scope">
            <MenuAction :scope="scope" :menu="menuList" @info="onInfo(scope.row)" @delete="onDelete(scope.row)" />
          </template>
        </elf-table>
        <Pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="onPageChange"
          padding="20px 20px 0 20px"
        />
      </div>
    </div>
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="resetList">
      <el-form class="filter-line-form" size="small" style="padding-top: 10px" label-width="140px">
        <FormInput title="众包单编号" v-model="listQuery.orderNo" placeholder="请输入众包单编号"></FormInput>
        <FormInput title="众包名称" v-model="listQuery.name" placeholder="请输入众包名称关键字"></FormInput>

        <!-- <FormInput
          title="众包单用预算金额"
          v-model="listQuery.crowdSourcingcrowdSourcingBudget"
          placeholder="请输入预算金额"
        ></FormInput> -->
        <FormInput
          title="关联工单编号"
          v-model="listQuery.associationOrderNo"
          placeholder="请输入关联工单编号"
        ></FormInput>
        <FormInput title="客户商名称" v-model="listQuery.customerTenantName" placeholder="请输入客户商名称"></FormInput>
        <!-- <FormInput title="网点名称" v-model="listQuery.siteName" placeholder="请输入网点名称"></FormInput> -->
        <FormSelect
          title="状态"
          multiple
          v-model="listQuery.statuses"
          :options="myPublishedStatuslist"
          placeholder="支持多选"
        >
        </FormSelect>
      </el-form>
    </FilterDrawer>
    <ExportDialog ref="exportDialog"></ExportDialog>
  </div>
</template>

<script>
import downLoadFile from '@/utils/downLoadFile'
import ExportDialog from '@/views/order/components/exportDialog.vue'

import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
import PageTitle from '@/components/pageTitle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import ElfTable from '@/components/elfTable'
import { tableRules } from './components/formdes'
import OrgTree from '@/components/orgTree/childTreeIndex.vue'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/index'
import { getCrowdSourcingOrderPage, removeCrowdSourcingOrder } from '@/apis/outManage'
import { myPublishedStatuslist, crowdSourcingOrderStatusMap } from '@/utils/enum'
export default {
  name: 'MyPublishedTasks',
  components: {
    OrgTree,
    PageTitle,
    AdvancedFilter,
    FilterDrawer,
    FormSelect,
    FormInput,
    ElfTable,
    MenuAction,
    Pagination,
    FlowTag,
    ExportDialog // 导出
  },
  props: {},
  data() {
    return {
      crowdSourcingOrderStatusMap,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        includeChildAll: true,
        orderNo: '',
        name: '',
        statuses: [],
        serviceStation: '',
        crowdSourcingcrowdSourcingBudget: '',
        associationOrderNo: '',
        customerTenantName: '',
        // siteName: '',
        keyword: ''
      },
      total: 0,
      isShowMoreSearch: false,
      tableLoading: false,
      tableRules,
      menuList: [
        {
          label: '详情',
          elIcon: 'info',
          eventName: 'info'
        },
        {
          label: '删除',
          elIcon: 'delete',
          eventName: 'delete',
          permission: 'delete'
        }
      ],
      list: [],
      myPublishedStatuslist
    }
  },
  computed: {},
  watch: {},
  created() {},
  activated() {
    this.getTableData()
  },
  methods: {
    // 分页
    onPageChange() {
      this.getTableData()
    },
    // 删除
    onDelete(row) {
      console.log(row)
      this.$confirm('确认删除该众包单?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          await removeCrowdSourcingOrder({ orderNo: row.orderNo })
          this.$message.success('删除成功')
          this.getTableData()
        })
        .catch(() => {})
    },
    // 详情
    onInfo(row) {
      console.log(row)
      this.$perHistory.push({
        key: this.$pathKeys.TaskOverview,
        query: { orderNo: row.orderNo }
      })
    },
    // 导出
    exportData() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/crowdSourcing/order/export',
        name: '众包订单导出报表.xlsx',
        params: { ...this.listQuery }
      })
    },
    // 重置
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        includeChildAll: true,
        orderNo: '',
        name: '',
        statuses: [],
        serviceStation: '',
        crowdSourcingcrowdSourcingBudget: '',
        associationOrderNo: '',
        customerTenantName: '',
        // siteName: '',
        keyword: ''
      }
      this.getTableData()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.getTableData()
    },
    // 新建众包
    addTask() {
      this.$perHistory.push({ key: this.$pathKeys.CreateOutsourcingTask })
      // this.$router.push('/outManage/addTask')
    },
    // 选择组织
    selectOrg(org) {
      console.log(org)
      this.listQuery.providerId = org.orgId
      this.getTableData()
    },
    //切换显示隐藏
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    // 获取表格数据
    async getTableData() {
      try {
        this.tableLoading = true
        const { result, total } = await getCrowdSourcingOrderPage(this.listQuery)
        this.list = result
        this.total = total
        this.tableLoading = false
      } catch (error) {
        this.tableLoading = false
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    }
  }
}
</script>

<style scoped lang="scss">
.myApplications {
  padding: 0;
  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;
  }
}
</style>
