<!-- 付款单列表 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <div class="page-content">
        <status-quick-search
          :title="`付款单列表（${total}）`"
          :provider-merge-status.sync="listQuery.flowStatus"
          :statusList="OrderStatusList"
          @success="onSearch"
        >
          <template #actions>
            <el-button size="small" type="primary" v-hasPermission="'add'" @click="handlRequestForm()"
              >新建付款单</el-button
            >
            <el-button size="small" type="primary" v-hasPermission="'export'" @click="handleExport">导出</el-button>
          </template>
        </status-quick-search>
        <OrderTimePicker v-model="listQuery.timeRange" :options="filterTimes" @success="changeTime" />
        <!-- 高级筛选新样式 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <FormInput v-model="listQuery.paymentCode" placeholder="请输入付款单编号" />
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
          <el-table-column prop="paymentCode" label="付款单编号" min-width="200">
            <template slot-scope="scope">
              <el-button type="text" @click="handlRequestForm(scope.row)">{{
                scope.row.paymentCode || '--'
              }}</el-button>
            </template>
          </el-table-column>
          <el-table-column prop="supplierName" label="供应商" min-width="200" />
          <el-table-column prop="paymentAmount" label="付款金额" min-width="120" />
          <el-table-column prop="totalAmount" label="应对账款" min-width="120" />
          <el-table-column prop="paymentType" label="付款方式" min-width="120" />
          <el-table-column prop="paymentWay" label="付款类别" min-width="120" />
          <!-- 状态 -->
          <el-table-column label="状态" min-width="100">
            <template slot-scope="scope">
              <FlowTag :status="scope.row.flowStatus" :typeList="flowStatusMap" />
            </template>
          </el-table-column>
          <el-table-column prop="creatorName" label="发起人" min-width="150" :formatter="formatter" />
          <el-table-column prop="createTime" label="发起时间" min-width="200" :formatter="formatterDateTime" />
          <el-table-column prop="paymentPersonName" label="付款人" min-width="150" :formatter="formatter" />
          <el-table-column prop="paymentTime" label="付款单日期" min-width="200" :formatter="formatterDateTime" />

          <el-table-column prop="memo" label="备注" min-width="150" :formatter="formatter" />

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
        <el-form-item label="退货编号：">
          <el-input clearable v-model="listQuery.backFormCode" placeholder="请输入退货单编号"></el-input>
        </el-form-item>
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
        <el-form-item label="付款类别：" prop="paymentWay">
          <el-select filterable clearable v-model="listQuery.paymentWay" placeholder="请选择付款类别">
            <el-option label="自主采购" value="自主采购"></el-option>
            <el-option label="对外合作" value="对外合作"></el-option>
            <el-option label="其他" value="其他"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="付款方式：" prop="paymentType">
          <el-select filterable clearable v-model="listQuery.paymentType" placeholder="请选择付款方式">
            <el-option label="银行转账" value="银行转账"></el-option>
            <el-option label="银行承兑" value="银行承兑"></el-option>
            <el-option label="现金" value="现金"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import OrderTimePicker from '@/components/OrderTimePicker'

import { purchasePaymentPage, supplierList } from '@/apis/settlementCenter'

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
    FlowTag
  },
  props: {},
  data() {
    return {
      formatter,
      formatterDateTime,
      flowStatusMap,
      filterTimes: [
        { key: 6, label: '按发起时间' },
        { key: 0, label: '按付款时间' }
      ],
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        flowStatus: null,
        queryTimeType: 6
      },
      total: 0,
      isShowMoreSearch: false,
      tableLoading: false,

      menuList: [
        {
          label: '详情',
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
          label: '已拒绝',
          key: 'REJECT'
        },
        {
          label: '已完成',
          key: 'FINISH'
        },
        {
          label: '已撤销',
          key: 'REVOKE'
        }
      ],
      supplierList: [] // 供应商列表,
    }
  },
  computed: {},
  watch: {},
  filters: {},
  created() {
    this.getSupplierList()
  },
  activated() {
    this.getTableData()
  },
  methods: {
    // 时间选择组件
    changeTime({ beginTime, endTime, queryTimeType }) {
      this.listQuery = {
        ...this.listQuery,
        beginTime,
        endTime,
        queryTimeType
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

    // 导出
    handleExport() {
      const url = `/api/drsp_elf/purchase/payment/export`
      const str = `付款列表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery
      })
    },

    // 跳转详情
    handlRequestForm(row = {}) {
      this.$router.push({
        path: '/purchaseManage/paymentOrderDetail',
        query: { paymentId: row.paymentId || '' }
      })
    },
    async getTableData() {
      try {
        this.tableLoading = true
        const res = await purchasePaymentPage({ ...this.listQuery })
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

    // 导出
    exportData() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/crowdSourcing/order/export',
        name: '付款列表.xlsx',
        params: { ...this.listQuery }
      })
    },
    // 重置
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        status: null,
        beginTime: this.listQuery.beginTime,
        endTime: this.listQuery.endTime,
        queryTimeType: this.listQuery.queryTimeType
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
