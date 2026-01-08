<!-- 应付账款管理 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <div class="page-content">
        <!-- <status-quick-search
          :title="`应付账款管理（${total}）`"
          :provider-merge-status.sync="listQuery.flowStatus"
          :statusList="OrderStatusList"
          @success="onSearch"
        >
          <template #actions>
            <el-button size="small" type="primary" @click="handleExport">导出</el-button>
          </template>
        </status-quick-search> -->
        <PageTitle :title="`应付账款管理（${total}）`"></PageTitle>
        <!-- <OrderTimePicker v-model="listQuery.timeRange" :options="filterTimes" @success="changeTime" /> -->
        <!-- 高级筛选新样式 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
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
            <el-form-item label="">
              <el-date-picker v-model="endTime" type="date" placeholder="选择截止日期" value-format="yyyy-MM-dd" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList()">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
        </div>
        <!-- 表格 -->
        <el-table :data="list" border style="width: 100%" v-loading="tableLoading">
          <el-table-column prop="supplierName" label="供应商" min-width="200" />
          <el-table-column prop="paymentDays" label="账期" min-width="120" />
          <el-table-column prop="purchaseTotalAmount" label="采购单总金额" min-width="120" />
          <el-table-column prop="storeTotalAmount" label="入库总金额" min-width="120" />
          <el-table-column prop="billStoreAmount" label="入库总金额t(账期)" min-width="180" />
          <!-- 状态 -->
          <!-- <el-table-column label="状态" min-width="100">
            <template slot-scope="scope">
              <FlowTag :status="scope.row.flowStatus" :typeList="flowStatusMap" />
            </template>
          </el-table-column> -->
          <el-table-column
            prop="billReadyPaymentAmount"
            label="应付账款t(入库)"
            min-width="150"
            :formatter="formatter"
          />
          <el-table-column prop="paymentTotalAmount" label="累计付款t" min-width="200" :formatter="formatter" />
          <el-table-column prop="checkTotalAmount" label="累计发票" min-width="150" :formatter="formatter" />
          <el-table-column prop="billReadyCheckAmount" label="应收发票(入库)" min-width="200" :formatter="formatter" />
          <el-table-column prop="readyPaymentAmount" label="应付款(财务)" min-width="200" :formatter="formatter" />
          <el-table-column prop="backTotalAmount" label="退货总金额" min-width="200" :formatter="formatter" />

          <!-- 操作 -->
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction :scope="scope" :menu="menuList" @info="handlRequestForm(scope.row)" />
            </template>
          </el-table-column>
        </el-table>
        <Pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="onPageChange"
        />
      </div>
    </div>
    <FilterDrawer :visible.sync="isShowMoreSearch" size="600px" @confirm="onSearch" @reset="resetList">
      <el-form style="padding-top: 10px; width: 80%" label-width="140px">
        <el-form-item label="供应商：" prop="supplierId">
          <el-select style="width: 100%" clearable filterable v-model="listQuery.supplierId" placeholder="请选择供应商">
            <el-option
              v-for="item in supplierList"
              :key="item.supplierId"
              :label="item.supplierName"
              :value="item.supplierId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="截止日期：">
          <el-date-picker
            style="width: 100%"
            v-model="endTime"
            type="date"
            placeholder="选择截止日期"
            value-format="yyyy-MM-dd"
          />
        </el-form-item>
        <!-- 应付账款账期t-字段排序：ASC-升序;DESC-降序	 -->
        <el-form-item label="应付账款账期排序：">
          <el-select
            style="width: 100%"
            v-model="listQuery.billReadyPaymentAmountOrder"
            placeholder="请选择应付账款账期排序"
          >
            <el-option label="升序" value="ASC" />
            <el-option label="降序" value="DESC" />
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import OrderTimePicker from '@/components/OrderTimePicker'

import { getPurchasePaymentStatPage, supplierList } from '@/apis/settlementCenter'

import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/index'

import downLoadFile from '@/utils/downLoadFile'
import { formatter, formatterDateTime } from '@/utils/util'

import StatusQuickSearch from '@/views/order/repair/components/StatusQuickSearch.vue'
import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
import { flowStatusMap } from '@/utils/enum'
import PageTitle from '@/components/pageTitle'
import dayjs from 'dayjs'

export default {
  name: 'paymentOrderList',
  components: {
    StatusQuickSearch,
    AdvancedFilter,
    FilterDrawer,
    FormSelect,
    FormInput,

    MenuAction,
    Pagination,
    OrderTimePicker,
    FlowTag,
    PageTitle
  },
  props: {},
  data() {
    return {
      formatter,
      formatterDateTime,
      flowStatusMap,
      filterTimes: [{ key: 6, label: '按虚拟入库时间' }],
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        beginTime: '2024-01-01'
      },
      total: 0,
      isShowMoreSearch: false,
      tableLoading: false,

      menuList: [
        {
          label: '供应商对账',
          elIcon: 'info',
          eventName: 'info'
        }
      ],
      uploadVisible: false, // 导入弹窗显示状态
      list: [],

      contractTypeList: [], // 合同列表

      OrderStatusList: [
        // 采购流程状态:待审核:READY_APPROVE 拒绝:REJECT 撤销:REVOKE 已完成:FINISH 已取消:CANCEL

        {
          label: '全部',
          key: null
        },
        {
          label: '待审核',
          key: 'READY_APPROVE'
        },
        {
          label: '拒绝',
          key: 'REJECT'
        },
        {
          label: '已完成',
          key: 'FINISH'
        },
        {
          label: '已取消',
          key: 'CANCEL'
        }
      ],
      supplierList: [], // 供应商列表,
      endTime: dayjs().format('YYYY-MM-DD') // 默认今天
    }
  },
  computed: {},
  watch: {},
  filters: {},
  created() {
    this.getSupplierList()
    this.getTableData()
  },
  activated() {},
  methods: {
    // // 时间选择组件
    // changeTime({ beginTime, endTime }) {
    //   this.listQuery = {
    //     ...this.listQuery,
    //     beginTime,
    //     endTime
    //   }
    //   this.onSearch()
    // },
    // 获取供应商列表
    async getSupplierList() {
      try {
        const data = await supplierList()
        this.supplierList = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    // 导出
    handleExport() {
      const url = `/api/drsp_elf/purchase/payment/export`
      const str = `付款列表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery,
        endTime: this.endTime
      })
    },

    // 跳转详情
    handlRequestForm(row = {}) {
      this.$router.push({
        path: '/inventorySettingManage/stockInDetailList',
        query: { supplierId: row.supplierId || '' }
      })
    },
    async getTableData() {
      try {
        this.tableLoading = true
        const res = await getPurchasePaymentStatPage({
          endTime: this.endTime,
          ...this.listQuery
        })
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

    // 重置
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        status: null,
        beginTime: this.listQuery.beginTime
      }
      this.onSearch()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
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
/* 输入框、下拉、日期统一高度和样式 */
.full-width {
  width: 100%;
}
</style>
