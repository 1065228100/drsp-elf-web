<!-- 采购单列表 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <div class="page-content">
        <status-quick-search
          :title="`采购单列表（${total}）`"
          :provider-merge-status.sync="listQuery.flowStatus"
          :statusList="flowStatusList"
          @success="onSearch"
        >
          <template #actions>
            <el-button size="small" type="primary" v-hasPermission="'add'" @click="handleRequestForm()"
              >新建采购单</el-button
            >
            <el-button size="small" type="primary" v-hasPermission="'export'" @click="handleExport()">导出</el-button>
          </template>
        </status-quick-search>

        <OrderTimePicker v-model="listQuery.timeRange" :options="filterTimes" @success="changeTime" />
        <!-- 高级筛选新样式 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <el-form-item>
              <el-input clearable v-model="listQuery.purchaseFormCode" placeholder="请输入采购编号"></el-input>
            </el-form-item>
            <el-form-item>
              <el-select clearable filterable v-model="listQuery.orderStatus" placeholder="请选择采购单状态">
                <el-option v-for="item in orderStatusList" :key="item.key" :label="item.label" :value="item.key" />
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
          <el-table-column prop="purchaseFormCode" label="采购单号" min-width="200">
            <template slot-scope="scope">
              <el-button type="text" @click="handleRequestForm(scope.row)">{{ scope.row.purchaseFormCode }}</el-button>
            </template>
          </el-table-column>
          <el-table-column prop="supplierName" label="供应商名称" min-width="200" />
          <el-table-column prop="totalAmount" label="采购金额" min-width="120" :formatter="formatter" />
          <!-- 流程状态 -->
          <el-table-column label="流程状态" min-width="100">
            <template slot-scope="scope">
              <FlowTag :status="scope.row.flowStatus" :typeList="purchaseOrderStatusMap" />
            </template>
          </el-table-column>

          <el-table-column label="订单状态" min-width="100">
            <template slot-scope="scope">
              <FlowTag :status="scope.row.orderStatus" :typeList="productionPurchaseOrderStatusMap" />
            </template>
          </el-table-column>

          <el-table-column prop="creatorName" label="发起人" min-width="150" :formatter="formatter" />
          <el-table-column prop="createTime" label="发起时间" min-width="200" :formatter="formatterDateTime" />
          <el-table-column prop="purchasePersonName" label="采购人" min-width="150" :formatter="formatter" />
          <el-table-column prop="purchaseTime" label="采购时间" min-width="200" :formatter="formatterDateTime" />

          <el-table-column prop="purchaseMode" label="采购模式" min-width="150" :formatter="formatter" />
          <el-table-column prop="purchaseType" label="采购类别" min-width="150" :formatter="formatter" />
          <el-table-column prop="contractCode" label="采购合同编号" min-width="180" :formatter="formatter" />
          <el-table-column prop="receiver" label="收货联系人" min-width="150" :formatter="formatter" />
          <el-table-column prop="receiverPhone" label="收货联系电话" min-width="150" :formatter="formatter" />
          <el-table-column
            prop="address"
            label="收货地址"
            show-overflow-tooltip
            min-width="150"
            :formatter="formatter"
          />
          <!-- 操作 -->
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction :scope="scope" :menu="menuList" @info="handleRequestForm(scope.row)" />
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
        <el-form-item label="采购编号：">
          <el-input clearable v-model="listQuery.purchaseFormCode" placeholder="请输入采购编号"></el-input>
        </el-form-item>
        <el-form-item label="采购单状态：">
          <el-select
            clearable
            filterable
            style="width: 100%"
            v-model="listQuery.orderStatus"
            placeholder="请选择采购单状态"
          >
            <el-option v-for="item in orderStatusList" :key="item.key" :label="item.label" :value="item.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="采购申请编号：">
          <el-input clearable v-model="listQuery.applyCode" placeholder="请输入采购申请编号"></el-input>
        </el-form-item>
        <el-form-item label="采购合同编号：">
          <el-input clearable v-model="listQuery.contractCode" placeholder="请输入采购合同编号"></el-input>
        </el-form-item>

        <el-form-item label="采购模式：">
          <el-select
            clearable
            filterable
            style="width: 100%"
            v-model="listQuery.purchaseMode"
            placeholder="请选择采购模式"
          >
            <el-option label="仓库领取" value="仓库领取" />
            <el-option label="现场领取" value="现场领取" />
          </el-select>
        </el-form-item>
        <el-form-item label="采购类别：">
          <el-select
            style="width: 100%"
            clearable
            filterable
            v-model="listQuery.purchaseType"
            placeholder="请选择采购类别"
          >
            <el-option v-for="item in purchaseType" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import { purchasePage } from '@/apis/settlementCenter'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/index'
import downLoadFile from '@/utils/downLoadFile'
import { formatter, formatterDateTime } from '@/utils/util'
import StatusQuickSearch from '@/views/order/repair/components/StatusQuickSearch.vue'
import OrderTimePicker from '@/components/OrderTimePicker'
import { purchaseOrderStatusMap, productionPurchaseOrderStatusMap } from '@/utils/enum'
import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'

export default {
  name: 'purchaseOrderList',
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
      purchaseOrderStatusMap,
      productionPurchaseOrderStatusMap,
      formatter,
      formatterDateTime,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        flowStatus: null,
        orderStatus: '',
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
      list: [],

      contractTypeList: [], // 合同列表
      flowStatusList: [
        { label: '全部', key: null },
        { label: '待审核', key: 'READY_APPROVE' },
        { label: '拒绝', key: 'REJECT' },
        { label: '撤销', key: 'REVOKE' },
        { label: '已完成', key: 'FINISH' },
        { label: '已取消', key: 'CANCEL' }
      ],
      filterTimes: [
        { key: 6, label: '按发起时间' },
        { key: 0, label: '按采购时间' }
      ],
      orderStatusList: [
        { label: '未生效', key: 'NOT_EFFECT' },
        { label: '未入库', key: 'NOT_STOCK' },
        { label: '部分入库', key: 'PART_STOCK' },
        { label: '全部入库', key: 'ALL_STOCK' }
      ],
      purchaseType: [
        {
          label: '安防',
          value: '安防'
        },
        {
          label: '物联网',
          value: '物联网'
        },
        {
          label: '对外合作',
          value: '对外合作'
        },
        {
          label: '其他',
          value: '其他'
        }
      ]
    }
  },
  computed: {},
  watch: {},
  filters: {},
  created() {},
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

    // 导出
    handleExport() {
      const url = `/api/drsp_elf/purchase/export`
      const str = `采购单列表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery
      })
    },

    // 详情
    handleRequestForm(row = {}) {
      this.$router.push({
        path: '/purchaseManage/purchaseOrderDetail',
        query: { purchaseId: row.purchaseId || '' }
      })
    },
    async getTableData() {
      try {
        this.tableLoading = true
        const res = await purchasePage({ ...this.listQuery })
        this.list = res.result || []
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
