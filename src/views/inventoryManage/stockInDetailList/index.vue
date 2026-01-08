<!-- 入库明细 -->

<template>
  <div class="app-container main-page order-page contentSetting productList">
    <div style="display: flex">
      <product-tree @selectOrg="selectOrg" />

      <div class="right">
        <PageTitle :title="`入库明细（${total}）`">
          <!-- <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button> -->
        </PageTitle>
        <!-- 分割线 -->
        <OrderTimePicker v-model="listQuery.timeRange" :options="filterTimes" @success="changeTime" />

        <div class="flex-space-between">
          <el-form size="small" :inline="true" :model="listQuery" class="form-inline">
            <el-form-item label="">
              <el-input clearable v-model="listQuery.equipmentName" placeholder="请输入名称"></el-input>
            </el-form-item>
            <el-form-item label="">
              <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入型号"></el-input>
            </el-form-item>

            <el-form-item prop="supplierId">
              <el-select clearable filterable v-model="listQuery.supplierId" placeholder="请选择供应商">
                <el-option
                  v-for="item in supplierList"
                  :key="item.supplierId"
                  :label="item.supplierName"
                  :value="item.supplierId"
                />
              </el-select>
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
        <el-table :data="productList" border style="width: 100%" v-loading="tableLoading">
          <el-table-column
            label="供应商"
            min-width="180"
            show-overflow-tooltip
            prop="supplierName"
            :formatter="formatter"
          />
          <el-table-column
            label="入库单编号"
            min-width="200"
            show-overflow-tooltip
            prop="storeFormCode"
            :formatter="formatter"
          >
            <template slot-scope="scope">
              <el-button
                :disabled="scope.row.warehouseType != 'WAREHOUSE'"
                type="text"
                @click="handlStoreFormCode(scope.row)"
                >{{ scope.row.storeFormCode || '--' }}</el-button
              >
            </template>
          </el-table-column>

          <el-table-column
            label="货品名称"
            min-width="180"
            show-overflow-tooltip
            prop="equipmentName"
            :formatter="formatter"
          />

          <el-table-column
            label="货品型号"
            min-width="180"
            show-overflow-tooltip
            prop="modelNumber"
            :formatter="formatter"
          />

          <el-table-column label="货品品牌" min-width="180" show-overflow-tooltip prop="brand" :formatter="formatter" />

          <el-table-column
            label="入库数量"
            sortable
            min-width="100"
            show-overflow-tooltip
            prop="storeQuantity"
            :formatter="formatter"
          />

          <el-table-column
            label="采购单价"
            sortable
            min-width="100"
            show-overflow-tooltip
            prop="purchaseUnitPrice"
            :formatter="formatter"
          />

          <el-table-column
            label="入库金额"
            min-width="100"
            sortable
            show-overflow-tooltip
            prop="amount"
            :formatter="formatter"
          />
          <el-table-column
            label="仓库类型"
            sortable
            min-width="100"
            show-overflow-tooltip
            prop="warehouseType"
            :formatter="formatter"
          >
            <!-- 仓库类型: WAREHOUSE-仓库；PERSONAL-个人 -->
            <template slot-scope="{ row }">
              {{ getWarehouseTypeName(row.warehouseType) }}
            </template>
          </el-table-column>
          <el-table-column
            label="入库时间"
            min-width="200"
            show-overflow-tooltip
            prop="storeDate"
            sortable
            :formatter="formatterDateTime"
          />
          <el-table-column
            label="账期入库时间"
            min-width="200"
            sortable
            show-overflow-tooltip
            prop="paymentTime"
            :formatter="formatterDateTime"
          />

          <el-table-column
            label="采购单编号"
            min-width="200"
            show-overflow-tooltip
            prop="purchaseFormCode"
            :formatter="formatter"
          >
            <template slot-scope="scope">
              <el-button type="text" @click="handlePurchaseFormCode(scope.row)">{{
                scope.row.purchaseFormCode
              }}</el-button>
            </template>
          </el-table-column>
          <el-table-column
            label="已勾稽数量"
            min-width="200"
            show-overflow-tooltip
            prop="checkQuantity"
            :formatter="formatter"
          />
        </el-table>

        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
      </div>
      <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="onReset">
        <el-form style="width: 80%" size="small" :model="listQuery" ref="productForm" :label-width="formLabelWidth">
          <el-form-item label="名称：" prop="equipmentName">
            <el-input clearable v-model="listQuery.equipmentName" placeholder="请输入名称"></el-input>
          </el-form-item>

          <el-form-item label="型号：" prop="modelNumber">
            <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入型号"></el-input>
          </el-form-item>

          <el-form-item label="品牌：" prop="brand">
            <el-input clearable v-model="listQuery.brand" placeholder="请输入品牌"></el-input>
          </el-form-item>
          <el-form-item label="供应商：" prop="supplierId">
            <el-select clearable filterable v-model="listQuery.supplierId" placeholder="请选择供应商">
              <el-option
                v-for="item in supplierList"
                :key="item.supplierId"
                :label="item.supplierName"
                :value="item.supplierId"
              />
            </el-select>
          </el-form-item>
        </el-form>
      </FilterDrawer>
    </div>
  </div>
</template>

<script>
import downLoadFile from '@/utils/downLoadFile'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import Pagination from '@/components/pagination/contentSettingStyle'
import OrderTimePicker from '@/components/OrderTimePicker'

import PageTitle from '@/components/pageTitle'
import ProductTree from '@/views/system/productList/components/ProductTree.vue'
import MenuAction from '@/components/menuAction'
import { formatter, formatterDateTime } from '@/utils/util'
import ProviderSelect from '@/components/providerSelect/index.vue'

import { equipmentStoreStatPage, supplierList } from '@/apis/settlementCenter'
export default {
  name: 'StockInDetailList',
  components: {
    ProductTree,
    PageTitle,
    MenuAction,
    // ElfTable,
    Pagination,
    AdvancedFilter,
    FilterDrawer,
    ProviderSelect,
    OrderTimePicker
    // EditDialog
    // ProductDialog,
    // UploadProductDialog
  },
  data() {
    return {
      formatter,
      formatterDateTime,
      isShowMoreSearch: false,
      total: 0,
      //   tableRules,
      tableLoading: false,
      dialogVisible: false,
      selectedProduct: null,
      formLabelWidth: '120px',
      //   warehouseOptions: [], // 仓库列表
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        numberPositive: false //  取消 勾稽数量大于0 过滤
      },
      productList: [],
      menuList: [{ label: '详情', elIcon: 'info', eventName: 'details' }],
      groupId: '',
      supplierList: [], // 供应商列表,
      filterTimes: [
        { key: 6, label: '按入库时间' }
        // { key: 0, label: '按入库时间' }
      ]
    }
  },
  computed: {
    supplierId() {
      return this.$route.query.supplierId || ''
    }
  },
  watch: {
    supplierId: {
      handler(newVal) {
        this.listQuery.supplierId = newVal
      },
      immediate: true
    }
  },
  created() {
    // this.queryList()
    this.getSupplierList()
  },
  methods: {
    getWarehouseTypeName(warehouseType) {
      if (warehouseType === 'WAREHOUSE') {
        return '仓库'
      } else if (warehouseType === 'PERSONAL') {
        return '个人'
      } else {
        return '--'
      }
    },
    // 采购单详情
    handlePurchaseFormCode(row = {}) {
      if (!row.purchaseId) return
      this.$router.push({
        path: '/purchaseManage/purchaseOrderDetail',
        query: { purchaseId: row.purchaseId || '' }
      })
    },
    // 入库单跳转详情
    handlStoreFormCode(row) {
      if (!row.storeId) return
      this.$router.push({
        path: '/inventorySettingManage/stockInOrderDetail',
        query: { storeId: row.storeId || '' }
      })
    },
    // 时间选择组件
    changeTime({ beginTime, endTime }) {
      this.listQuery = {
        ...this.listQuery,
        beginTime,
        endTime,
        queryTimeType: 0
      }
      this.onSearch()
    },
    // 获取供应商列表
    async getSupplierList() {
      try {
        const data = await supplierList()
        this.supplierList = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    //
    selectOrg(data) {
      if (data.groupId === '全部设备类型') {
        this.listQuery.groupId = ''
      } else {
        this.listQuery.groupId = data.groupId
      }
      this.onSearch()
    },
    // 切换更多搜索
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    //进场请求 - 获取器材列表
    async queryList() {
      try {
        this.tableLoading = true
        const res = await equipmentStoreStatPage({
          ...this.listQuery
        })

        this.productList = res.result || []
        this.total = res.total
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      } finally {
        this.tableLoading = false
      }
    },

    handleExport() {
      downLoadFile(`/api/drsp_elf/equipment/export`, `产品列表.xlsx`, 'POST', {
        groupId: this.groupId,
        ...this.listQuery
      })
    },
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    onReset() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        beginTime: this.listQuery.beginTime,
        endTime: this.listQuery.endTime,
        queryTimeType: this.listQuery.queryTimeType,
        numberPositive: false //  取消 勾稽数量大于0 过滤
      }
      this.onSearch()
    }
  }
}
</script>

<style scoped lang="less">
.productList {
  padding: 0;
}
.right {
  flex: 1;
  padding: 20px;
  box-sizing: border-box;
  padding: 20px;
  overflow-y: auto;
  white-space: nowrap;
}
.form-inline {
  position: relative;
  display: flex;
  align-items: center;
  // flex-wrap: wrap;
  gap: 10px;
}
.switch {
  margin-left: auto;
}
</style>
