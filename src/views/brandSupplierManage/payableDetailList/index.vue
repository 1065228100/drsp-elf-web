<!-- 应付账款明细 -->
<template>
  <div class="app-container">
    <div>
      <el-page-header title="" content="应付账款明细" @back="goBack" />
      <el-divider></el-divider>
      <!-- <OrderTimePicker
        v-model="listQuery.timeRange"
        :isReadyConfirm="true"
        :options="filterTimes"
        @success="changeTime"
      /> -->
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
          <!-- 供应商类别 -->
          <el-form-item label="" prop="supplierType">
            <el-select
              clearable
              filterable
              style="width: 100%"
              v-model="listQuery.supplierType"
              placeholder="请选择供应商类别"
            >
              <el-option
                :label="item.label"
                :value="item.value"
                v-for="(item, index) in supplierTypeList"
                :key="index"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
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

      <el-collapse v-model="activeNames" v-loading="tableLoading">
        <!-- 入库明细 -->
        <el-collapse-item name="1">
          <template slot="title">
            <h3>入库明细</h3>
          </template>
          <el-table :data="rkList" border style="width: 100%">
            <el-table-column prop="storeFormCode" label="入库单编号" min-width="200">
              <template slot-scope="scope">
                <el-button type="text" @click="handlRequestFormRk(scope.row)">{{
                  scope.row.storeFormCode || '--'
                }}</el-button>
              </template>
            </el-table-column>
            <el-table-column prop="supplierName" label="供应商" min-width="200" :formatter="formatter" />

            <!-- <el-table-column prop="storeTime" label="入库日期" min-width="200" :formatter="formatterDateTime" /> -->
            <el-table-column prop="storeQuantity" label="采购单金额" min-width="120" :formatter="formatter" />
            <el-table-column prop="storeAmount" label="本次入库金额" min-width="120" :formatter="formatter" />
            <!-- 状态 -->
            <el-table-column label="状态" min-width="100">
              <template slot-scope="scope">
                <FlowTag :status="scope.row.flowStatus" :typeList="flowStatusMap" />
              </template>
            </el-table-column>
            <el-table-column prop="storePersonName" label="入库人" min-width="150" :formatter="formatter" />
            <el-table-column prop="storeTime" label="入库发起日期" min-width="200" :formatter="formatterDateTime" />
            <el-table-column prop="memo" label="备注" min-width="150" :formatter="formatter" />

            <!-- 操作 -->
            <el-table-column label="操作" width="100" fixed="right">
              <template slot-scope="scope">
                <MenuAction :scope="scope" :menu="menuList" @info="handlRequestFormRk(scope.row)" />
              </template>
            </el-table-column>
          </el-table>
          <Pagination :total="rkTotal" :pageNo.sync="rkPageNo" :pageSize.sync="rkPageSize" @pageChange="getRkList" />
        </el-collapse-item>

        <!-- 付款明细 -->
        <el-collapse-item name="2">
          <template slot="title">
            <h3>付款明细</h3>
          </template>
          <el-table :data="fkList" border style="width: 100%">
            <el-table-column prop="paymentCode" label="付款单编号" min-width="200">
              <template slot-scope="scope">
                <el-button type="text" @click="handlRequestFormFk(scope.row)">{{
                  scope.row.paymentCode || '--'
                }}</el-button>
              </template>
            </el-table-column>
            <el-table-column prop="supplierName" label="供应商" min-width="200" />
            <el-table-column prop="paymentAmount" label="付款金额" min-width="120" />
            <el-table-column prop="totalAmount" label="应对账款" min-width="120" />
            <el-table-column prop="paymentType" label="付款类别" min-width="120" />
            <el-table-column prop="paymentWay" label="付款方式" min-width="120" />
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
                <MenuAction :scope="scope" :menu="menuList" @info="handlRequestFormFk(scope.row)" />
              </template>
            </el-table-column>
          </el-table>
          <Pagination :total="fkTotal" :pageNo.sync="fkPageNo" :pageSize.sync="fkPageSize" @pageChange="getFkList" />
        </el-collapse-item>

        <!-- 发票勾稽明细 -->
        <el-collapse-item name="3">
          <template slot="title">
            <h3>发票勾稽明细</h3>
          </template>
          <el-table :data="gjList" border style="width: 100%">
            <el-table-column prop="checkFormCode" label="勾稽单编号" min-width="200">
              <template slot-scope="scope">
                <el-button type="text" @click="handlRequestFormGj(scope.row)">{{
                  scope.row.checkFormCode || '--'
                }}</el-button>
              </template>
            </el-table-column>
            <el-table-column prop="supplierName" label="供应商" min-width="200" />
            <!-- 状态 -->
            <el-table-column label="状态" min-width="100">
              <template slot-scope="scope">
                <FlowTag :status="scope.row.flowStatus" :typeList="flowStatusMap" />
              </template>
            </el-table-column>
            <el-table-column prop="creatorName" label="发起人" min-width="150" :formatter="formatter" />
            <el-table-column prop="createTime" label="发起时间" min-width="200" :formatter="formatterDateTime" />
            <el-table-column prop="checkPersonName" label="勾稽人" min-width="150" :formatter="formatter" />
            <el-table-column prop="checkTime" label="勾稽时间" min-width="200" :formatter="formatterDateTime" />

            <el-table-column prop="invoiceDate" label="发票日期" min-width="200" :formatter="formatterDateTime" />
            <el-table-column prop="invoiceAmount" label="发票金额" min-width="100" :formatter="formatter" />
            <el-table-column prop="checkAmount" label="勾稽设备金额" min-width="120" :formatter="formatter" />
            <el-table-column prop="contractAmount" label="备注" min-width="150" :formatter="formatter" />
            <!-- 操作 -->
            <el-table-column label="操作" width="100" fixed="right">
              <template slot-scope="scope">
                <MenuAction :scope="scope" :menu="menuList" @info="handlRequestFormGj(scope.row)" />
              </template>
            </el-table-column>
          </el-table>
          <Pagination :total="gjTotal" :pageNo.sync="gjPageNo" :pageSize.sync="gjPageSize" @pageChange="getGjList" />
        </el-collapse-item>
      </el-collapse>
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
        <!-- 供应商类别 -->
        <el-form-item label="供应商类别：" prop="supplierType">
          <el-select
            clearable
            filterable
            style="width: 100%"
            v-model="listQuery.supplierType"
            placeholder="请选择供应商类别"
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in supplierTypeList"
              :key="index"
            ></el-option>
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
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import OrderTimePicker from '@/components/OrderTimePicker'
import dayjs from 'dayjs'

import { stockInOrderPage, supplierList, purchasePaymentPage, purchaseCheckPage } from '@/apis/settlementCenter'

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
  name: 'stockInOrderList',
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
      supplierTypeList: [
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
      ],
      formatter,
      formatterDateTime,
      flowStatusMap,
      filterTimes: [{ key: 6, label: '按入库时间' }],
      listQuery: {
        queryTimeType: '0',
        flowStatus: null,
        flowStatus: 'FINISH',
        beginTime: '2024-01-01'
      },
      rkTotal: 0,
      isShowMoreSearch: false,
      tableLoading: false,

      menuList: [
        {
          label: '详情',
          elIcon: 'info',
          eventName: 'info'
        }
      ],
      rkList: [], // 入库列表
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
      rkPageNo: 1, // 采购入库分页
      rkPageSize: 10, // 采购入库分页
      fkList: [], // 采购付款列表
      fkTotal: 0, // 采购付款列表总条数
      fkPageNo: 1, // 采购付款分页
      fkPageSize: 10, // 采购付款分页
      gjList: [], // 勾稽列表
      gjTotal: 0, // 勾稽列表总条数
      gjPageNo: 1, // 勾稽分页
      gjPageSize: 10, // 勾稽分页
      activeNames: ['1', '2', '3'],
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
    goBack() {
      this.$router.go(-1)
    },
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
      const url = `/api/drsp_elf/purchase/store/export`
      const str = `入库列表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery
      })
    },

    // 入库单跳转详情
    handlRequestFormRk(row) {
      this.$router.push({
        path: '/inventoryManage/stockInOrderDetail',
        query: { storeId: row.storeId || '' }
      })
    },
    // 付款跳转详情
    handlRequestFormFk(row) {
      this.$router.push({
        path: '/purchaseManage/paymentOrderDetail',
        query: { paymentId: row.paymentId || '' }
      })
    },
    // 勾稽跳转详情
    handlRequestFormGj(row) {
      this.$router.push({
        path: '/purchaseManage/reconciliationOrderDetail',
        query: { checkId: row.checkId || '' }
      })
    },
    async getTableData() {
      try {
        this.tableLoading = true
        await Promise.all([this.getRkList(), this.getFkList(), this.getGjList()])
      } catch (error) {
      } finally {
        this.tableLoading = false
      }
    },
    // 获取采购入库列表
    async getRkList() {
      try {
        this.tableLoading = true
        const res = await stockInOrderPage({
          ...this.listQuery,
          endTime: this.endTime,
          rkPageNo: this.rkPageNo, // 采购入库分页
          rkPageSize: this.rkPageSize // 采购入库分页
        })
        this.rkList = res.result
        this.rkTotal = res.total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 获取采购付款列表
    async getFkList() {
      try {
        this.tableLoading = true
        const res = await purchasePaymentPage({
          ...this.listQuery,
          endTime: this.endTime,
          fkPageNo: this.fkPageNo, // 采购付款分页
          fkPageSize: this.fkPageSize // 采购付款分页
        })
        this.fkList = res.result
        this.fkTotal = res.total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 获取勾稽列表
    async getGjList() {
      try {
        this.tableLoading = true
        const res = await purchaseCheckPage({
          ...this.listQuery,
          endTime: this.endTime,
          gjPageNo: this.gjPageNo, // 勾稽分页
          gjPageSize: this.gjPageSize // 勾稽分页
        })
        this.gjList = res.result
        this.gjTotal = res.total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },

    // 导出
    exportData() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/crowdSourcing/order/export',
        name: '合同登记列表.xlsx',
        params: { ...this.listQuery }
      })
    },
    // 重置
    resetList() {
      this.rkPageNo = 1
      this.fkPageNo = 1
      this.gjPageNo = 1
      this.listQuery = {
        queryTimeType: '0',
        flowStatus: 'FINISH',
        endTime: this.listQuery.endTime
      }
      this.onSearch()
    },
    // 查询
    onSearch() {
      this.fkPageNo = 1
      this.rkPageNo = 1
      this.gjPageNo = 1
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
.app-container {
  box-sizing: border-box;
  padding: 20px;
  background-color: #fff;
  border-radius: 20px;
  height: auto !important;
}

/* 输入框、下拉、日期统一高度和样式 */
.full-width {
  width: 100%;
}
</style>
