<!-- 我的众包管理 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <OrgTree @selectOrg="selectOrg" placeholder="站点名称"></OrgTree>
      <div class="page-content">
        <PageTitle :title="`众包工单（${total}）`">
          <!-- <el-button size="small" type="primary" @click="exportData">导出</el-button> -->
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
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left">
          <template slot="orderNo" slot-scope="scope">
            <el-button type="text" @click="onInfo(scope.row)">{{ scope.row.orderNo }}</el-button>
          </template>
          <template slot="taskCompleteCount" slot-scope="scope">
            {{ scope.row.taskCompleteCount }} / {{ scope.row.taskCount }}
          </template>
          <template slot="status" slot-scope="scope">
            <FlowTag :status="scope.row.cooperateOrderStatus" :typeList="crowdSourcingOrderStatusMap" />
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
          v-model="listQuery.crowdSourcingBudget"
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
          :options="managementStatusList"
          placeholder="支持多选"
        />
      </el-form>
    </FilterDrawer>
    <ExportDialog ref="exportDialog"></ExportDialog>
  </div>
</template>

<script>
import { managementStatusList, crowdSourcingOrderStatusMap } from '@/utils/enum'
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
import { getCrowdSourcingManageList, getCrowdSourcingPayList, removeCrowdSourcingOrder } from '@/apis/outManage'
import ExportDialog from '@/components/exportDialog'
export default {
  name: 'executionManagement',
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
  props: {
    detailKey: {
      type: String,
      default: 'OutsourcingTaskDetails'
    },
    isCrowdSourcing: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      crowdSourcingOrderStatusMap,
      managementStatusList,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        includeChildAll: true,
        orderNo: '',
        name: '',
        statuses: [],
        serviceStation: '',
        crowdSourcingBudget: '',
        associationOrderNo: '',
        customerTenantName: ''
      },
      total: 0,
      isShowMoreSearch: false,
      tableLoading: false,
      tableRules,
      menuList: [
        {
          label: '详情',
          elIcon: 'info',
          eventName: 'info',
          permission: 'info'
        },
        {
          label: '删除',
          elIcon: 'delete',
          eventName: 'delete',
          permission: 'delete'
        }
      ],
      list: [],
      statusOptions: [
        { label: '草稿', key: 'DRAFT' },
        { label: '待审核', key: 'PENDING' },
        { label: '发布中', key: 'PUBLISHING' },
        { label: '已终止', key: 'TERMINATED' },
        { label: '已合作', key: 'COOPERATED' },
        { label: '已关闭', key: 'CLOSED' },
        { label: '已驳回', key: 'REJECTED' }
      ]
    }
  },
  computed: {},
  watch: {},
  created() {},
  methods: {
    async getTableData() {
      try {
        this.tableLoading = true
        let res = null
        if (this.isCrowdSourcing) {
          res = await getCrowdSourcingPayList({ ...this.listQuery, status: 'COOPERATION' }) // 众包交付列表
        } else {
          res = await getCrowdSourcingManageList({ ...this.listQuery, status: 'COOPERATION' }) // 众包管理列表
        }
        this.list = res.result
        this.total = res.total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 分页
    onPageChange() {
      this.getTableData()
    },
    // 删除
    async onDelete(row) {
      try {
        await this.$esConfirm({ content: `确定删除当前施工单？` })
        await removeCrowdSourcingOrder({
          orderNo: row.orderNo
        })
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 详情
    onInfo(row) {
      const back = this.$route.fullPath

      this.$perHistory.push({
        key: this.$pathKeys[this.detailKey],
        query: {
          // id: row.id,
          orderNo: row.orderNo,
          back
        }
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
        crowdSourcingBudget: '',
        associationOrderNo: '',
        customerTenantName: ''
      }
      this.getTableData()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.getTableData()
    },

    // 选择组织
    selectOrg(org) {
      this.listQuery.providerId = org.id
      this.getTableData()
    },
    //切换显示隐藏
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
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
