<!-- 申领单管理列表 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <OrgTree @selectOrg="selectOrg" placeholder="站点名称"></OrgTree>
      <div class="page-content">
        <status-quick-search
          :title="`货品申领单列表（${total}）`"
          :provider-merge-status.sync="listQuery.flowStatus"
          :statusList="OrderStatusList"
          :repair-status-filters="OrderStatusList"
          @success="onSearch"
        >
          <!-- <template #actions>
            <el-button size="small" type="primary" v-hasPermission="'add'" @click="handlRequestForm"
              >新建申领单</el-button
            >
          </template> -->
        </status-quick-search>
        <!-- 分割线 -->
        <el-divider></el-divider>
        <!-- 高级筛选新样式 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <FormInput v-model="listQuery.orderNo" placeholder="请输入申领单号" />
            <el-form-item label="">
              <el-select clearable filterable v-model="listQuery.flowType" placeholder="请选择申领类型">
                <el-option v-for="item in flowTypeList" :key="item.value" :label="item.label" :value="item.value" />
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
          <el-table-column prop="orderNo" label="申领单号" width="160">
            <template slot-scope="scope">
              <el-button type="text" @click="handlRequestForm(scope.row)">{{ scope.row.orderNo || '--' }}</el-button>
            </template>
          </el-table-column>

          <el-table-column prop="flowTypeDesc" label="申领类型" min-width="200" />

          <el-table-column prop="warehouseName" label="申领仓库" min-width="100" :formatter="formatter" />
          <el-table-column prop="providerName" label="所属服务站" min-width="120" :formatter="formatter" />
          <!-- 状态 -->
          <el-table-column label="状态" min-width="100">
            <template slot-scope="scope">
              <FlowTag :status="scope.row.flowStatus" :typeList="flowStatusMap" />
            </template>
          </el-table-column>
          <el-table-column prop="applyTotalQuantity" label="申领数" min-width="150" :formatter="formatter" />
          <el-table-column prop="assignTotalQuantity" label="分配数" min-width="150" :formatter="formatter" />
          <el-table-column prop="childOrderQuantity" label="领料单数" min-width="150" :formatter="formatter" />
          <el-table-column prop="creatorName" label="申领人" min-width="150" :formatter="formatter" />
          <el-table-column prop="createTimeDesc" label="申领时间" min-width="200" :formatter="formatter" />
          <el-table-column prop="memo" label="领用备注" min-width="150" :formatter="formatter" />
          <el-table-column prop="receiver" label="收货人" min-width="150" :formatter="formatter" />
          <el-table-column prop="receiverPhone" label="收货人电话" min-width="150" :formatter="formatter" />
          <el-table-column
            prop="address"
            label="收货地址"
            min-width="150"
            show-overflow-tooltip
            :formatter="formatter"
          />

          <!-- 操作 -->
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction
                :scope="scope"
                :menu="menuList"
                @info="handlRequestForm(scope.row)"
                @delete="onDelete(scope.row)"
              />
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
        <el-form-item label="申领单号：">
          <el-input clearable v-model="listQuery.orderNo" placeholder="请输入申领单号"></el-input>
        </el-form-item>
        <el-form-item label="合同名称：">
          <el-input clearable v-model="listQuery.contractName" placeholder="请输入合同名称"></el-input>
        </el-form-item>
        <el-form-item label="申领类型：" prop="flowType">
          <el-select class="full-width" clearable filterable v-model="listQuery.flowType" placeholder="请选择申领类型">
            <el-option v-for="item in flowTypeList" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态：">
          <el-select clearable filterable class="full-width" v-model="listQuery.flowStatus" placeholder="请选择">
            <el-option
              :label="item.label"
              :value="item.key"
              v-for="item in OrderStatusList"
              :key="item.key"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="仓库：">
          <el-select clearable class="full-width" v-model="listQuery.warehouseId" placeholder="请选择">
            <el-option
              :label="item.warehouseName"
              :value="item.warehouseId"
              v-for="item in warehouseList"
              :key="item.warehouseId"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'

import { equipmentApplyOrderPage, warehouseList, equipmentApplyOrderDelete } from '@/apis/settlementCenter'
// import  from '@/views/InvoiceInfoManage/CustomerInvoiceData/components/UploadDialog.vue'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/index'
import { flowStatusMap } from '@/utils/enum'

import downLoadFile from '@/utils/downLoadFile'
import dayjs from 'dayjs'
import { formatter } from '@/utils/util'
import OrgTree from '@/components/orgTree/childTreeIndex.vue'
import StatusQuickSearch from '@/views/order/repair/components/StatusQuickSearch.vue'

export default {
  name: 'materialManageList',
  components: {
    StatusQuickSearch,
    AdvancedFilter,
    FilterDrawer,
    FormSelect,
    FormInput,
    MenuAction,
    Pagination,
    OrgTree,
    FlowTag
  },
  props: {},
  data() {
    return {
      formatter,
      flowStatusMap,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        flowStatus: null
      },
      total: 0,
      isShowMoreSearch: false,
      tableLoading: false,
      flowTypeList: [
        {
          label: '维修申领',
          value: 'REPAIR_APPLY'
        },
        {
          label: '工程申领',
          value: 'ENGINEERING_APPLY'
        },
        {
          label: '备货申领',
          value: 'STOCK_APPLY'
        }
      ],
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
      uploadVisible: false, // 导入弹窗显示状态
      list: [],

      contractTypeList: [], // 合同列表

      OrderStatusList: [
        // 流转状态 待申领:READY_APPLY 申领中:IN_APPLY 已退回:BACK 已完成:FINISH 已关单:CLOSE
        {
          label: '全部',
          key: null
        },
        {
          label: '待申领',
          key: 'READY_APPLY'
        },
        {
          label: '申领中',
          key: 'IN_APPLY'
        },
        {
          label: '退回',
          key: 'BACK'
        },
        {
          label: '已完成',
          key: 'FINISH'
        },
        {
          label: '已关闭',
          key: 'CLOSE'
        }
      ],
      warehouseList: [] // 仓库list
    }
  },
  computed: {},
  watch: {},
  filters: {
    formatterDate(val, format = 'YYYY-MM-DD') {
      return val ? dayjs(+val).format(format) : '--'
    }
  },
  created() {
    // this.getContractTypeList()
    // this.getCustomerServiceProviderList()
  },
  activated() {},
  methods: {
    // 仓库列表
    async getWarehouseList() {
      try {
        this.$set(this.listQuery, 'warehouseId', '')
        const { result } = await warehouseList({ includeChildAll: true, orgId: this.listQuery.providerId || '' })
        this.warehouseList = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    async selectOrg(org) {
      this.listQuery.providerId = org.id
      await this.getWarehouseList()
      this.getTableData()
    },

    // 导出
    handleExport() {
      const url = `/api/drsp_elf/project_contract/contract/export`
      const str = `合同列表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery
      })
    },

    // 获取合同列表
    async getContractList() {
      try {
        const data = await contractList()
        this.contractList = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 器材申领单编号注册
    handlRequestForm(row) {
      this.$router.push({
        path: '/materialDispatchManage/materialRequestDetail',
        query: { orderNo: row.orderNo || '' }
      })
    },
    async getTableData() {
      try {
        this.tableLoading = true
        const res = await equipmentApplyOrderPage({ ...this.listQuery })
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
      await this.$esConfirm({ content: `确定删除当前申领单？` })
      try {
        await equipmentApplyOrderDelete({
          orderNo: row.orderNo
        })
        this.$message.success('删除成功')
        this.getTableData()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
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
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        providerId: this.listQuery.providerId || ''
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
