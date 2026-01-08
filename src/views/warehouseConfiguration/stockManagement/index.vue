<!-- 出入库管理 -->
<template>
  <div class="app-container main-page order-page contentSetting warehouseList">
    <div style="display: flex">
      <org-tree class="treeBox" ref="customerTree" @selectCustomer="selectCustomer" placeholder="请输入名称查询" />
      <div class="right">
        <!-- 标题 -->
        <PageTitle :title="`出入库单列表（${total}）`">
          <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button>
        </PageTitle>
        <!-- 标题 -->

        <div class="flex-space-between">
          <!-- 查询条件 -->
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <FormInput v-model="listQuery.orderNo" placeholder="请输入单号"></FormInput>
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
          <div>
            <span style="padding-right: 10px">包含下级</span>
            <el-switch v-model="listQuery.includeChildAll" @change="queryList" />
          </div>
          <!-- 查询条件 -->
        </div>
        <!-- 表格 -->
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="tableList" align="left">
          <template slot="orderNo" slot-scope="scope">
            <el-button type="text" @click="handleDetails(scope.row)">{{ scope.row.orderNo }}</el-button>
          </template>
          <template slot="storeQuantity" slot-scope="scope">
            <span>{{ scope.row.groupCount }}|{{ scope.row.storeQuantity }}</span>
          </template>
          <template slot="operations" slot-scope="scope">
            <MenuAction :scope="scope" :menu="menuList" @details="handleDetails(scope.row)"></MenuAction>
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
        <el-form-item label="单号：" :label-width="formLabelWidth" prop="orderNo">
          <el-input clearable v-model="listQuery.orderNo" placeholder="请输入单号"></el-input>
        </el-form-item>

        <el-form-item label="仓库ID：" :label-width="formLabelWidth" prop="warehouseId">
          <el-input clearable v-model="listQuery.warehouseId" placeholder="请输入仓库ID"></el-input>
        </el-form-item>

        <el-form-item label="库存类型：" :label-width="formLabelWidth">
          <el-select class="full-width" clearable v-model="listQuery.stockType" placeholder="请选择库存类型">
            <el-option label="入库" value="STOCK_IN"></el-option>
            <el-option label="出库" value="STOCK_OUT"></el-option>
            <el-option label="流转" value="CIRCULATION"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="流转类型：" :label-width="formLabelWidth">
          <el-select class="full-width" clearable v-model="listQuery.flowType" placeholder="请选择流转类型">
            <el-option label="采购入库" value="PURCHASE_IN"></el-option>
            <el-option label="利旧入库" value="REUSE_IN"></el-option>
            <el-option label="盘点入库" value="INVENTORY_IN"></el-option>
            <el-option label="正常出库" value="NORMAL_OUT"></el-option>
            <el-option label="损耗出库" value="LOSS_OUT"></el-option>
            <el-option label="盘点出库" value="INVENTORY_OUT"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="开始时间：" :label-width="formLabelWidth">
          <el-date-picker
            v-model="listQuery.beginTime"
            type="date"
            placeholder="选择开始日期"
            value-format="yyyy-MM-dd"
          >
          </el-date-picker>
        </el-form-item>

        <el-form-item label="结束时间：" :label-width="formLabelWidth">
          <el-date-picker v-model="listQuery.endTime" type="date" placeholder="选择结束日期" value-format="yyyy-MM-dd">
          </el-date-picker>
        </el-form-item>
      </el-form>
    </FilterDrawer>
    <!-- 高级筛选 -->
    <ExportDialog ref="exportDialog" />
  </div>
</template>

<script>
import { tableRules } from './components/formdes'
import ApiSystem from '@/apis/system'
import OrgTree from '@/views/dataCockpit/components/OrgTree.vue'
import PageTitle from '@/components/pageTitle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/contentSettingStyle'
import ExportDialog from '@/views/order/components/exportDialog.vue'

export default {
  name: 'stockManagement',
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
    ExportDialog
  },
  data() {
    return {
      tableRules,
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        orderNo: '',
        warehouseId: '',
        stockType: '',
        flowType: '',
        beginTime: '',
        endTime: '',
        orgId: '',
        includeChildAll: true
      },
      isShowMoreSearch: false,
      tableLoading: false,
      menuList: [{ label: '详情', elIcon: 'info', eventName: 'details' }],
      tableList: [],
      formLabelWidth: '140px'
    }
  },
  created() {
    this.queryList()
  },
  methods: {
    handleDetails(row) {
      this.$perHistory.push({
        key: this.$pathKeys.StockDetail,
        query: {
          back: '/stockManagement',
          orderNo: row.orderNo
        }
      })
    },

    async queryList() {
      try {
        this.tableLoading = true
        const params = { ...this.listQuery }
        if (params.createTimeRange && params.createTimeRange.length === 2) {
          params.startTime = params.createTimeRange[0]
          params.endTime = params.createTimeRange[1]
        }
        delete params.createTimeRange
        const { result, total } = await ApiSystem.warehouseStockOrderPageAPI(params)
        this.tableList = result
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },

    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        orderNo: '',
        warehouseId: '',
        stockType: '',
        flowType: '',
        beginTime: '',
        endTime: '',
        orgId: this.listQuery.orgId,
        includeChildAll: true
      }
      this.queryList()
    },

    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },

    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },

    handleExport() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/warehouse/stock/order/export',
        name: '出入库单列表.xlsx',
        params: { ...this.listQuery }
      })
    },

    selectCustomer(e) {
      this.$set(this.listQuery, 'orgId', e.orgId)
      this.onSearch()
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
