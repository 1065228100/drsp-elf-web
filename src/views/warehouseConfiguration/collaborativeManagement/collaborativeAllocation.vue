<!-- 协同分配 -->
<template>
  <div class="app-container main-page order-page contentSetting warehouseList">
    <div style="display: flex">
      <org-tree class="treeBox" ref="customerTree" @selectCustomer="selectCustomer" placeholder="请输入名称查询" />
      <div class="right">
        <!-- 标题 -->
        <PageTitle :title="`流转单列表（${total}）`">
          <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button>
        </PageTitle>
        <!-- 标题 -->

        <div class="flex-space-between">
          <!-- 查询条件 -->
          <el-form @submit.native.prevent :model="listQuery" ref="queryRef" :inline="true" size="small">
            <FormInput @keyup.enter.native="onSearch" v-model="listQuery.orderNo" placeholder="请输入单号"></FormInput>
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
          <div class="fec" style="padding-bottom: 10px">
            <span style="padding-right: 10px">包含下级</span>
            <el-switch
              style="padding-right: 10px"
              :active-value="true"
              :inactive-value="false"
              v-model="listQuery.includeChildAll"
              @change="onSearch"
            />
          </div>
          <!-- 查询条件 -->
        </div>
        <!-- 表格 -->
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="tableList" align="left">
          <template slot="orderNo" slot-scope="scope">
            <el-link type="primary" :underline="false" @click="handleDetails(scope.row)">{{
              scope.row.orderNo
            }}</el-link>
          </template>
          <template slot="statusDesc" slot-scope="scope">
            <receipt-tag :status="scope.row.status" />
          </template>
          <template slot="operations" slot-scope="scope">
            <MenuAction
              :scope="scope"
              :menu="menuList"
              @details="handleDetails(scope.row)"
              @edit="handleEdit(scope.row)"
              @delete="handleDelete(scope.row)"
            ></MenuAction>
          </template>
        </elf-table>
        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
        <!-- 表格 -->
      </div>
    </div>
    <!-- 高级筛选 -->
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="resetList">
      <el-form style="width: 80%" size="mini" :model="listQuery">
        <!-- <el-form-item label="开始时间：" :label-width="formLabelWidth">
          <el-date-picker
            v-model="listQuery.beginTime"
            type="date"
            placeholder="选择开始时间"
            clearable
            value-format="yyyy-MM-dd"
            format="yyyy-MM-dd"
          ></el-date-picker>
        </el-form-item>

        <el-form-item label="结束时间：" :label-width="formLabelWidth">
          <el-date-picker
            v-model="listQuery.endTime"
            type="date"
            placeholder="选择结束时间"
            clearable
            value-format="yyyy-MM-dd "
            format="yyyy-MM-dd "
          ></el-date-picker>
        </el-form-item> -->

        <el-form-item label="流转类型：" :label-width="formLabelWidth">
          <!-- 工程申领:ENGINEERING_REQUEST 维修申领:REPAIR_REQUEST 领用退回:RETURN_REQUEST 其他:OTHER -->
          <el-select v-model="listQuery.flowType" clearable placeholder="请选择流转类型">
            <el-option label="工程申领" value="ENGINEERING_REQUEST"></el-option>
            <el-option label="维修申领" value="REPAIR_REQUEST"></el-option>
            <el-option label="领用退回" value="RETURN_REQUEST"></el-option>
            <el-option label="其他" value="OTHER"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="库存类型：" :label-width="formLabelWidth">
          <el-select v-model="listQuery.stockType" clearable placeholder="请选择库存类型">
            <el-option label="入库" value="STOCK_IN"></el-option>
            <el-option label="出库" value="STOCK_OUT"></el-option>
            <el-option label="流转" value="CIRCULATION"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="仓库ID：" :label-width="formLabelWidth">
          <el-input v-model="listQuery.warehouseId" clearable placeholder="请输入仓库ID"></el-input>
        </el-form-item>
      </el-form>
    </FilterDrawer>
    <!-- 高级筛选 -->
  </div>
</template>

<script>
import { allocationTableRules } from './components/formdes'
import warehouseApi from '@/apis/warehouse'
import ReceiptTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'

import OrgTree from '@/views/dataCockpit/components/OrgTree.vue'
import PageTitle from '@/components/pageTitle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/contentSettingStyle'

export default {
  name: 'collaborativeAllocation',
  components: {
    OrgTree,
    PageTitle,
    AdvancedFilter,
    FilterDrawer,
    FormSelect,
    FormInput,
    MenuAction,
    ElfTable,
    Pagination,
    ReceiptTag
  },
  props: {},
  data() {
    return {
      tableRules: allocationTableRules,
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        includeChildAll: true, // 是否包含下级
        orderNo: '', // 单号
        beginTime: '', // 开始时间
        endTime: '', // 结束时间
        flowType: '', // 流转类型
        stockType: '', // 库存类型
        customerId: '', // 客户ID
        warehouseId: '' // 仓库ID
      },
      isShowMoreSearch: false,
      tableLoading: false,
      menuList: [{ label: '详情', elIcon: 'info', eventName: 'details' }],
      tableList: [],
      visible: true,
      isdisable: false,
      formLabelWidth: '140px'
    }
  },
  computed: {},
  watch: {},
  created() {
    this.queryList()
  },
  methods: {
    // 获取状态对应的标签类型
    getStatusType(status) {
      const statusMap = {
        0: 'info', // 待处理
        1: 'warning', // 处理中
        2: 'success', // 已完成
        3: 'danger' // 已取消
      }
      return statusMap[status] || 'info'
    },

    handleDetails(row) {
      this.$perHistory.push({
        key: this.$pathKeys.CirculationDetail,
        query: {
          orderNo: row.orderNo,
          back: '/collaborativeManagement/collaborativeAllocation',
          customerQueryFlag: true
        }
      })
    },

    async queryList() {
      try {
        this.tableLoading = true
        const res = await warehouseApi.getStockFlowOrderPage({
          ...this.listQuery,
          customerQueryFlag: true
        })
        this.tableList = res.result || []
        this.total = res.total || 0
        this.tableLoading = false
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.tableLoading = false
      }
    },

    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        includeChildAll: true,
        orderNo: '',
        beginTime: '',
        endTime: '',
        flowType: '',
        stockType: '',
        customerId: '',
        warehouseId: ''
      }
      this.onSearch()
    },

    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },

    //2.6 切换显示隐藏
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },

    // 导出
    handleExport() {
      warehouseApi
        .exportStockFlowOrder(this.listQuery)
        .then((res) => {
          if (res && res.code === 0) {
            window.open(res.data)
          } else {
            this.$message.error(res.msg || '导出失败')
          }
        })
        .catch((error) => {
          console.error('导出流转单失败', error)
        })
    },

    async selectCustomer(e) {
      if (e && e.orgId) {
        this.listQuery.customerId = e.orgId
        this.onSearch()
      }
    }
  }
}
</script>

<style scoped lang="less">
.warehouseList {
  padding: 0;
  .right {
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    padding: 20px;
    overflow-y: auto;
    white-space: nowrap;
  }
}
</style>
