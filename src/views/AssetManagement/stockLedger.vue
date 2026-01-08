<!-- 出入库台账列表 -->
<template>
  <div class="app-container main-page order-page contentSetting warehouseList">
    <div style="display: flex">
      <!-- <org-tree class="treeBox" ref="customerTree" @selectCustomer="selectCustomer" placeholder="请输入名称查询" /> -->
      <!-- <OrgCustomerTree @selectOrg="selectOrg" :showTag="true" @selectCustomer="selectCustomer" /> -->
      <CustomerTree
        class="treeBox"
        ref="customerTree"
        :showTag="true"
        @selectCustomer="selectCustomer"
        placeholder="网点名称"
      />
      <div class="right">
        <!-- 标题 -->
        <PageTitle :title="`出入库台账（${total}）`">
          <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button>
        </PageTitle>
        <!-- 标题 -->
        <OrderTimePicker
          style="margin-top: 6px; margin-bottom: 10px"
          :is-ready-confirm="true"
          v-model="listQuery.timeRange"
          @success="changeTime"
        />
        <div class="flex-space-between">
          <!-- 查询条件 -->
          <el-form @submit.native.prevent :model="listQuery" ref="queryRef" :inline="true" size="small">
            <!-- 库房 -->
            <el-form-item label="">
              <el-select v-model="listQuery.warehouseId" clearable placeholder="请选择库房">
                <el-option
                  v-for="item in warehouseList"
                  :key="item.warehouseId"
                  :label="item.warehouseName"
                  :value="item.warehouseId"
                ></el-option>
              </el-select>
            </el-form-item>
            <!-- 设备类型 -->
            <el-form-item label="">
              <el-select v-model="listQuery.productId" clearable placeholder="请选择设备类型">
                <el-option
                  v-for="item in departmentList"
                  :key="item.productId"
                  :label="item.productName"
                  :value="item.productId"
                ></el-option>
              </el-select>
            </el-form-item>
            <!-- 操作类型 -->
            <el-form-item label="">
              <el-select v-model="listQuery.type" clearable placeholder="请选择操作类型">
                <el-option
                  v-for="item in operationTypeList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </el-form-item>
            <!-- 搜索输入框 -->
            <el-form-item label="">
              <el-input
                clearable
                :style="{ width: '250px' }"
                v-model="listQuery.keyword"
                placeholder="请输入设备名称、规格型号搜索"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList">重置</el-button>
            </el-form-item>
            <!-- <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item> -->
          </el-form>

          <!-- 查询条件 -->
        </div>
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
        <DataScreening :dataScreeningList="dataScreeningList" />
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
        <el-form-item label="开始时间：" :label-width="formLabelWidth">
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
        </el-form-item>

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

    <!-- 修改设备弹窗 -->
    <modify-device-dialog
      :visible.sync="modifyDialogVisible"
      :device-data="currentDevice"
      @success="handleModifySuccess"
    />
  </div>
</template>

<script>
import { tableRules } from './components/formdes.js'
import OrderTimePicker from '@/components/OrderTimePicker'

import warehouseApi from '@/apis/warehouse'
import ReceiptTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'

// import OrgTree from '@/views/dataCockpit/components/OrgTree.vue'
import PageTitle from '@/components/pageTitle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/contentSettingStyle'
import DataScreening from './components/DataScreening.vue'
import ModifyDeviceDialog from './components/ModifyDeviceDialog.vue'
import CustomerTree from '@/components/orgTree/customerTree.vue'
import {
  getDeviceOutInPage,
  warehouseList,
  departmentList,
  getProviderInventory,
  deleteDevice
} from '@/apis/assetManagement'
export default {
  name: 'stockLedger',
  components: {
    // OrgTree,
    PageTitle,
    AdvancedFilter,
    FilterDrawer,
    FormSelect,
    FormInput,
    MenuAction,
    ElfTable,
    Pagination,
    ReceiptTag,
    OrderTimePicker,
    DataScreening,
    ModifyDeviceDialog,
    CustomerTree
  },
  props: {},
  data() {
    return {
      tableRules: tableRules,
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        includeChildAll: true, // 是否包含下级
        beginTime: '', // 开始时间
        endTime: '', // 结束时间
        warehouseId: '', // 仓库ID
        productId: '', // 设备类型
        type: '', // 操作类型
        keyword: '' // 搜索设备名称、规格型号
      },
      isShowMoreSearch: false,
      tableLoading: false,
      modifyDialogVisible: false,
      currentDevice: {},
      menuList: [
        { label: '详情', elIcon: 'info', eventName: 'details' },
        { label: '修改', elIcon: 'edit', eventName: 'edit', permission: 'edit' },
        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      tableList: [],
      visible: true,
      isdisable: false,
      formLabelWidth: '140px',
      warehouseList: [],
      departmentList: [],
      operationTypeList: [
        { label: '出库', value: 'OUT' },
        { label: '入库', value: 'IN' }
      ],
      dataScreeningList: []
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getWarehouseList()
    this.getDepartmentList()
    this.getProviderInventory()
  },
  methods: {
    async selectOrg(e) {
      this.listQuery.providerId = e.id
      this.listQuery.customerOrgId = ''
      this.listQuery.queryFrameworkType = 1
      this.onSearch()
    },

    // 获取服务商库存统计
    async getProviderInventory() {
      const res = await getProviderInventory({
        ...this.listQuery
      })
      this.dataScreeningList = [
        {
          name: '总数（不包括暂存库）',
          curPeriodValue: res.totalNum
        },
        {
          name: '新设备库',
          curPeriodValue: res.newNum
        },
        {
          name: '旧设备库',
          curPeriodValue: res.oldNum
        },
        {
          name: '维修库',
          curPeriodValue: res.repairNum
        },
        {
          name: '报废库',
          curPeriodValue: res.scrapNum
        },

        {
          name: '现场安装设备',
          curPeriodValue: res.inventoryNum
        },

        {
          name: '暂存库',
          curPeriodValue: res.stashNum
        }
      ]
    },
    // 时间选择组件
    changeTime(e) {
      this.listQuery = { ...this.listQuery, ...e }
      this.onSearch()
    },

    handleDetails(row) {
      this.$perHistory.push({
        key: this.$pathKeys.StockLedgerDetail,
        query: {
          deviceId: row.deviceId
        }
      })
    },

    async queryList() {
      try {
        this.tableLoading = true
        const res = await getDeviceOutInPage({
          ...this.listQuery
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
        beginTime: '',
        endTime: '',
        warehouseId: '',
        productId: '',
        type: '',
        keyword: ''
      }
      this.onSearch()
    },

    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
      this.getProviderInventory()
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
    // 删除
    async handleDelete(row) {
      try {
        await this.$confirm('确定删除该设备吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await deleteDevice({ deviceId: row.deviceId })
        this.$message.success('删除成功')
        this.onSearch()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    async selectCustomer(e) {
      this.listQuery.customerOrgId = e.id
      // this.listQuery.queryFrameworkType = 2
      this.onSearch()
    },
    // 获取仓库列表
    async getWarehouseList() {
      try {
        const res = await warehouseList()
        this.warehouseList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        console.error('获取仓库列表失败', error)
      }
    },
    // 获取产品下拉列表
    async getDepartmentList() {
      try {
        const res = await departmentList()
        this.departmentList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        console.error('获取产品下拉列表失败', error)
      }
    },

    // 处理修改设备
    handleEdit(row) {
      this.currentDevice = { ...row }
      this.modifyDialogVisible = true
    },

    // 修改成功回调
    handleModifySuccess() {
      this.queryList()
    }
  }
}
</script>

<style scoped lang="less">
.warehouseList {
  padding: 0;
  .right {
    flex: 1;
    padding: 16px;
    box-sizing: border-box;
    overflow-y: auto;
    white-space: nowrap;
  }
}
</style>
