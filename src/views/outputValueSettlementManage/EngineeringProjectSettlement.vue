<!--  维修工程结算  -->
<template>
    <div class="main-page maintenance-project-settlement">
      <div class="flex">
        <!-- 左侧树 -->
        <OrgCustomerTree @selectOrg="selectOrg" @selectCustomer="selectCustomer" />
        <!-- 右侧内容 -->
        <div class="right">
          <div class="flex-space-between">
            <div class="flex-start-center">
              <h3 class="mr20">工单列表</h3>
              <el-radio-group
                style="white-space: nowrap"
                v-model="listQuery.stOrderStatus"
                size="small"
                clearable
                @change="onSearch"
              >
                <el-radio-button v-for="item in orderStatus" :key="item.label" :label="item.value">{{
                  item.text
                }}</el-radio-button>
              </el-radio-group>
            </div>
            <div>
              <el-button
                type="primary"
                size="mini"
                @click="onClickInitiateSettlement"
                :loading="exportLoading"
                v-if="listQuery.stOrderStatus === 0"
                >发起结算</el-button
              >
              <el-button type="primary" size="mini" @click="onClickExport" :loading="exportLoading">导出</el-button>
            </div>
          </div>
  
          <el-divider />
          <div class="flex-space-between">
            <el-form size="mini" :inline="true" :model="listQuery">
              <el-form-item>
                <el-input clearable v-model="listQuery.orderNo" placeholder="请输入单号" />
              </el-form-item>
  
              <el-form-item>
                <el-button type="primary" @click="onSearch">查询</el-button>
                <el-button @click="onReset">重置</el-button>
              </el-form-item>
  
              <el-form-item>
                <AdvancedFilter @click="toggleShowMore" />
              </el-form-item>
            </el-form>
            <div class="fec" style="padding-bottom: 10px">
              <span style="padding-right: 10px">包含辖内</span>
              <el-switch style="padding-right: 10px" v-model="listQuery.includeChildAll" @change="onSearch" />
            </div>
          </div>
          <!-- 表格 -->
          <elf-table
            @selection-change="selectionChange"
            style="width: 100%"
            :column-rules="MaintenanceProjectSettlementTableRule"
            isSort
            serialLabel="序号"
            :loading="tableLoading"
            bold-head
            :data="tableData"
            align="left"
            settingHeader
          >
            <template>
              <el-table-column fixed type="" width="1" />
              <el-table-column fixed :selectable="selectable" type="selection" width="50" />
            </template>

            <!--   是否外包   -->
            <template slot="performanceCode" slot-scope="{ row }">
              <div>{{ $isEmpty(row.performanceCode) ? '否' : '是' }}</div>
            </template>

            <!--   模板编号   -->
            <template slot="orderNo" slot-scope="{ row }">
              <div class="orderNo" @click="onClickDetail(row)">{{ row.orderNo }}</div>
            </template>
  
            <!--   结算金额   -->
            <template slot="amount" slot-scope="{ row }">
              <div class="amount">{{ [null, undefined, ''].includes(row.amount) ? '--' : row.amount }}</div>
            </template>
  
            <!--   创建时间   -->
            <template slot="orderCreateTime" slot-scope="{ row }">
              <div>{{ formatTime(row.orderCreateTime) }}</div>
            </template>
  
            <!--   完工时间   -->
            <template slot="orderFinishTime" slot-scope="{ row }">
              <div>{{ formatTime(row.orderFinishTime) }}</div>
            </template>
  
            <!--   审核时间   -->
            <template slot="orderApproveTime" slot-scope="{ row }">
              <div>{{ formatTime(row.orderApproveTime) }}</div>
            </template>
  
            <!--   信息化   -->
            <template slot="syncStatusDesc" slot-scope="{ row }">
              <div>{{ row.syncStatusDesc || '--' }}</div>
            </template>
  
            <!--   状态  -->
            <template slot="statusDesc" slot-scope="{ row }">
              <div class="status" :style="{ '--color': getStatus(row.status, 'color') }">
                {{ row.statusDesc || '--' }}
              </div>
            </template>
  
            <!--   操作  -->
            <template slot="operation" slot-scope="scope">
              <MenuAction
                :scope="scope"
                :menu="menuList"
                @details="onClickDetail(scope.row)"
                @delete="handleDelete(scope.row)"
              />
            </template>
          </elf-table>
          <!-- 分页 -->
          <pagination
            :total="total"
            :pageNo.sync="listQuery.pageNo"
            :pageSize.sync="listQuery.pageSize"
            @pageChange="getTableData"
            padding="20px 20px 0 20px"
          />
        </div>
  
        <!-- 高级筛选 -->
        <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="onReset">
          <el-form style="width: 80%" size="small" :model="listQuery" label-width="120px">
            <el-form-item label="巡检单号：">
              <FormInput style="width: 210px" v-model="listQuery.orderNo" placeholder="请输入单号" />
            </el-form-item>
  
            <!-- <el-form-item label="订单类型：">
              <FormSelect
                style="width: 210px"
                placeholder="请选择订单类型"
                v-model="listQuery.orderType"
                :options="orderTypeList"
              />
            </el-form-item> -->
  
            <el-form-item label="服务场景：">
              <FormSelect
                style="width: 210px"
                placeholder="请选择服务场景"
                v-model="listQuery.sceneId"
                :options="serviceSceneList"
              />
            </el-form-item>
  
            <el-form-item label="信息化：">
              <FormSelect
                style="width: 210px"
                placeholder="请选择信息化"
                v-model="listQuery.syncStatus"
                :options="informatization"
              />
            </el-form-item>
  
            <el-form-item label="创建时间：">
              <el-date-picker
                :picker-options="pickerOptions"
                style="width: 210px"
                v-model="createTime"
                type="daterange"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              />
            </el-form-item>
  
            <el-form-item label="完工时间：">
              <el-date-picker
                :picker-options="pickerOptions"
                style="width: 210px"
                v-model="finishTime"
                type="daterange"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              />
            </el-form-item>
  
            <el-form-item label="审核时间：">
              <el-date-picker
                :picker-options="pickerOptions"
                style="width: 210px"
                v-model="approveTime"
                type="daterange"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              />
            </el-form-item>
          </el-form>
        </FilterDrawer>
      </div>
      <SettlementTemplateDialog
        :visible.sync="isShowSettlementTemplateDialog"
        width="700px"
        title="结算模板选择"
        :data="settlementTableData"
        @confirm="onSettlementConfirm"
        :provider-id="$store.state.user.orgNumId"
      />
      <!-- 导出弹窗 -->
      <ExportDialog ref="exportDialog" />
    </div>
  </template>
  
<script>
import { getMaintenanceProjectSettlement, deleteMaintenanceProjectSettlement } from '@/apis/settlementCenter'
import Pagination from '@/components/pagination/contentSettingStyle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { MaintenanceProjectSettlementTableRule, orderStatus } from './EngineeringFormDes'
import ElfTable from '@/components/elfTable'
import MenuAction from '@/components/menuAction'
import ReceiptTag from '@/views/CollectionCenter/components/ReceiptTag.vue'
import dayjs from 'dayjs'
import { FormSelect, FormInput } from '@/components/form'
import ApiBaseInfo from '@/apis/baseInfo'
import ApiUser from '@/apis/user'
import SettlementTemplateDialog from './components/SettlementTemplateDialog.vue'
import { initiateSettlementStatement } from '@/apis/settlementCenter'
import ExportDialog from '@/views/order/components/exportDialog.vue'
import _ from 'lodash'
export default {
  name: 'MaintenanceProjectSettlement',
  components: {
    SettlementTemplateDialog,
    OrgCustomerTree,
    AdvancedFilter,
    FilterDrawer,
    ElfTable,
    MenuAction,
    Pagination,
    ReceiptTag,
    FormSelect,
    FormInput,
    ExportDialog
  },
  data() {
    return {
      MaintenanceProjectSettlementTableRule,
      informatization: [
        { value: 0, label: '否', key: 0 },
        { value: 1, label: '是', key: 1 }
      ], // 信息化列表
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        orderNo: '', // 工单编号
        includeChildAll: true, // 是否包含所有下级[默认包含]
        stOrderStatus: '', // 状态默认全部
        orderType: '2', // 订单类型-工程项目
        sceneId: '', // 服务场景
        syncStatus: '', // 信息化
        customerId: ''
      },
      isShowMoreSearch: false,
      orderStatus, // 订单状态列表
      // orderTypeList: [
      //   { label: '维修单', key: '1' },
      //   { label: '工程项目', key: '2' },
      //   { label: '巡检单', key: '3' },
      //   { label: '事项单', key: '4' }
      // ],
      tableData: [], // 表格数据
      settlementTableData: [], // 批量发起结算的表格数据
      menuList: [
        { label: '详情', elIcon: 'info', eventName: 'details' },
        { label: '重置', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      tableLoading: false, // 表格加载loading
      serviceSceneList: [], // 服务场景
      exportLoading: false,
      createTime: [], // 创建时间
      finishTime: [], // 工单完工时间
      approveTime: [], // 审核时间
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now()
        }
      },
      isShowSettlementTemplateDialog: false, // 是否显示发起结算弹框
      selectionList: [] // 选择列表
    }
  },
  async mounted() {
    this.getSceneList()
    if (!this.userInfo) {
      this.userInfo = await ApiUser.userInfo()
    }
  },
  activated() {
    this.getTableData()
  },
  methods: {
    /**
       * 多选的数据
       * @param data
       */
    selectionChange(data) {
      this.selectionList = data
    },
    /**
       * 待结算才可以批量结算
       * @param row
       * @returns {boolean}
       */
    selectable(row) {
      return row.status === 0
    },
    /**
       * 批量发起结算
       */
    onClickInitiateSettlement() {
      if (!this.selectionList.length) {
        return this.$message.error('请选择批量结算的数据！')
      }
      const data = [...new Set(this.selectionList.map((item) => item.customerTenantName))]
  
      this.settlementTableData = data.map((customerTenantName) => {
        const result = this.selectionList.find((item) => item.customerTenantName === customerTenantName)
        return {
          customerTenantName,
          customerId: result.customerId
        }
      })
      this.isShowSettlementTemplateDialog = true
    },
    /**
       * 点击结算确定按钮
       */
    async onSettlementConfirm(isNoTemplate) {
      const params = this.selectionList.map((itemX) => {
        const result = this.settlementTableData.find((item) => item.customerTenantName === itemX.customerTenantName)
        return {
          stOrderId: itemX.id, // 表格id
          stTemplateId: isNoTemplate ? '' : result.stTemplateId // 选择模板的id
        }
      })
      try {
        await initiateSettlementStatement(params)
        this.$message.success('成功发起结算！')
        await this.getTableData()
      } catch (e) {
        e.errMsg && this.$message.error(e.errMsg)
      }
    },
    /**
       * 获取场景下拉
       * @returns {Promise<void>}
       */
    async getSceneList() {
      try {
        const res = await ApiBaseInfo.serviceSceneProviderListAPI()
        this.serviceSceneList = res.map((item) => {
          return {
            label: item.sceneName,
            value: item.id,
            key: item.id
          }
        })
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取表格数据
    async getTableData() {
      try {
        this.tableLoading = true
        const params = {
          orderStartCreateTime: _.get(this.createTime, '[0]') ? dayjs(this.createTime[0]).startOf('d').valueOf() : '',
          orderEndCreateTime: _.get(this.createTime, '[1]') ? dayjs(this.createTime[1]).endOf('d').valueOf() : '',
          orderEndFinishTime: _.get(this.finishTime, '[1]') ? dayjs(this.finishTime[1]).endOf('d').valueOf() : '',
          orderStartFinishTime: _.get(this.finishTime, '[0]') ? dayjs(this.finishTime[0]).startOf('d').valueOf() : '',
          orderStartApproveTime: _.get(this.approveTime, '[0]')
            ? dayjs(this.approveTime[0]).startOf('d').valueOf()
            : '',
          orderEndApproveTime: _.get(this.approveTime, '[1]') ? dayjs(this.approveTime[1]).endOf('d').valueOf() : ''
        }
  
        const res = await getMaintenanceProjectSettlement({ ...params, ...this.listQuery })
        this.tableData = res.result || []
        // this.tableData = [{
        //   orderNo: '1234567890'
        // }]
        this.total = res.total || 0
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 删除
    async handleDelete(row) {
      try {
        await this.$esConfirm({ content: `确定重置？` })
        await deleteMaintenanceProjectSettlement(row.id)
        this.$message.success('重置成功')
        this.onSearch()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 详情
    onClickDetail(row) {
      this.$perHistory.push({
        key: this.$pathKeys.EngineeringProjectSettlementDetail,
        query: {
          id: row.id,
          status: row.status
        }
      })
    },
    /**
       * 点击高级筛选和外面普通筛选
       */
    onReset() {
      this.createTime = [] // 创建时间
      this.finishTime = [] // 工单完工时间
      this.approveTime = [] // 审核时间
      this.listQuery.orderType = '2' // 订单类型 工程项目
      this.listQuery.sceneId = '' // 服务场景
      this.listQuery.syncStatus = '' // 信息化
      this.isShowMoreSearch = false
      this.listQuery.stOrderStatus = ''
      this.listQuery.pageNo = 1
      this.listQuery.orderNo = ''
      this.getTableData()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.getTableData()
    },
    // 切换站点
    async selectOrg(e) {
      this.listQuery.providerId = e.id
      this.listQuery.customerId = ''
      this.listQuery.queryFrameworkType = '1'
      this.onSearch()
    },
    // 网点切换事件 1:站点架构 2:网点架构[默认站点架构]
    async selectCustomer(e) {
      this.listQuery.providerId = this.userInfo.orgId
      this.listQuery.customerId = e.id
      this.listQuery.queryFrameworkType = '2'
      this.onSearch()
    },
    // 切换更多搜索
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    /**
       * 格式化世界
       * @param time
       * @returns {string}
       */
    formatTime(time) {
      if (!time) {
        return '--'
      }
      return dayjs(time * 1).format('YYYY-MM-DD')
    },
    /**
       * 获取是否信息化
       */
    getSyncStatus(status) {
      const result = this.informatization.find((item) => `${item.value}` === `${status}`)
      if (!result) {
        return '--'
      }
      return result.label
    },
    /**
       * 获取状态
       */
    getStatus(status, field = 'text') {
      const result = this.orderStatus.find((item) => `${item.value}` === `${status}`)
      if (!result) {
        return '--'
      }
      return result[field]
    },
    /**
       * 点击导出
       */
    async onClickExport() {
      if (this.exportLoading) {
        return
      }
      this.exportLoading = true
  
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/settlement/order/page/export',
        name: '巡检任务结算.xlsx',
        params: {
          ...this.listQuery
        }
      })
  
      setTimeout(() => {
        this.exportLoading = false
      }, 500)
    },
    preUrl() {
      const preUrlMap = {
        development: 'http://localhost:8783',
        testing: 'https://tdrsp-elf.imyxg.com',
        production: 'https://drsp-elf.imyxg.com'
      }
      const nodeEnv = process.env.NODE_ENV
      return preUrlMap[nodeEnv]
    },
    /**
       * 点击跳转工单
       */
    onClickOrder(row) {
      const query = {
        token: this.$store.state.user.token,
        orgId: this.$store.state.user.orgNumId,
        tenantId: this.$store.state.user.tenantId
      }
      let queryList = []
      for (const key in query) {
        queryList.push(`${key}=${query[key]}`)
      }
      const queryStr = queryList.join('&')
      const src = `${this.preUrl()}/middlePage?${queryStr}&${row.linkInfo}`
      window.open(src, '_blank')
    }
  }
}
</script>
  
  <style scoped lang="less">
  .maintenance-project-settlement {
    padding: 0;
    .right {
      flex: 1;
      padding: 20px;
      height: calc(100vh - 110px);
      overflow-y: auto;
      box-sizing: border-box;
      .amount {
        color: #fd7e2b;
      }
      .orderNo {
        color: #2195fc;
        cursor: pointer;
      }
      .status {
        background-color: var(--color);
        color: #fff;
        width: max-content;
        border-radius: 4px;
        padding: 4px 8px;
        font-size: 12px;
        font-family: PingFangSC-Regular;
      }
    }
  
    /deep/ .el-form-item--small.el-form-item {
      margin-bottom: 6px;
    }
  
    /deep/ .pagination-container {
      display: flex;
      justify-content: space-between;
      align-content: center;
      & > div:last-child {
        display: none;
      }
    }
  }
  
  /deep/ .el-divider--horizontal {
    margin: 10px 0;
  }
  </style>
  