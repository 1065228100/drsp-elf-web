<!-- 值守工单列表 -->
<template>
  <div class="main-page contentSetting dutyOrderList">
    <div style="display: flex">
      <div class="page-content">
        <StatusQuickSearch
          :title="`值守工单（${total}）`"
          :provider-merge-status.sync="listQuery.providerMergeStatus"
          :status.sync="listQuery.status"
          @success="handleStatusQuickSearch"
        >
          <template #actions>
            <el-button @click="handleBatchDispatch" :disabled="selectedRows.length === 0">
              <i class="el-icon-s-promotion"></i>
              批量派发
            </el-button>
            <el-button @click="handleExport">
              <i class="el-icon-download"></i>
              导出
            </el-button>
          </template>
        </StatusQuickSearch>
        <OrderTimePicker
          :key="timePickerKey"
          v-model="listQuery.timeRange"
          :options="filterTimes"
          @success="handleTimeChange"
        />

        <!-- 搜索筛选区域 -->

        <!-- 头部状态查询  -->

        <!-- 时间选择 -->
        <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
          <el-form-item label="">
            <el-input v-model="listQuery.orderNo" placeholder="请输入工单编号" clearable filterable />
          </el-form-item>
          <el-form-item label="">
            <el-select
              v-model="listQuery.centerId"
              placeholder="请选择所属中心"
              clearable
              filterable
              @change="handleCenterChange"
            >
              <el-option v-for="item in centerList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="">
            <el-select
              @change="onSearch"
              v-model="listQuery.stationId"
              placeholder="请选择关联工位"
              clearable
              filterable
              :disabled="!listQuery.centerId"
            >
              <el-option v-for="item in stationList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="">
            <el-select
              @change="handleStatusChange"
              filterable
              v-model="listQuery.status"
              placeholder="请选择工单状态"
              clearable
            >
              <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <!-- 工程师查询选择列表 -->
          <el-form-item label="">
            <el-select
              @change="onSearch"
              collapse-tags
              v-model="listQuery.engineerIds"
              multiple
              placeholder="请选择工程师"
              clearable
              filterable
            >
              <el-option v-for="item in engineerOptions" :key="item.userNo" :label="item.name" :value="item.userNo" />
            </el-select>
          </el-form-item>
          <el-form-item label="">
            <el-switch v-model="listQuery.abnormalFilter" active-text="不含异常单" @change="onSearch" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSearch()"> 搜索 </el-button>
            <el-button @click="resetList()">重置</el-button>
          </el-form-item>
        </el-form>

        <!-- 表格 -->
        <el-table
          :data="list"
          border
          style="width: 100%"
          v-loading="tableLoading"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" align="center" :selectable="isRowSelectable" />
          <el-table-column prop="orderNo" label="编号" width="160">
            <template slot-scope="scope">
              <el-link type="primary" @click="handleView(scope.row)">{{ scope.row.orderNo }}</el-link>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template slot-scope="scope">
              <OrderStatusTag :status="scope.row.status" />
            </template>
          </el-table-column>
          <el-table-column
            prop="engineerNames"
            label="工程师"
            width="150"
            show-overflow-tooltip
            :formatter="formatter"
          />
          <el-table-column prop="centerName" label="值守中心" min-width="150" show-overflow-tooltip />
          <el-table-column prop="stationName" label="值守工位" min-width="150" show-overflow-tooltip />
          <el-table-column prop="batchName" label="值守班次" min-width="150" show-overflow-tooltip />
          <el-table-column prop="dutyDateDesc" label="班次日期" width="120" show-overflow-tooltip />
          <el-table-column prop="batchTimeRange" label="班次时间" width="140" show-overflow-tooltip />
          <el-table-column label="排班方案" width="140" show-overflow-tooltip prop="schemeName" />

          <el-table-column prop="totalScore" label="预绩效" width="120" align="right" />
          <el-table-column label="排班计划" width="160" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.planName || scope.row.planCode || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="实施地址" min-width="260" show-overflow-tooltip>
            <template slot-scope="scope">
              {{
                scope.row.address ||
                scope.row.contactAddress ||
                (scope.row.pointInfo && scope.row.pointInfo.fullAddress) ||
                '--'
              }}
            </template>
          </el-table-column>
          <el-table-column prop="contact" label="联系人" min-width="120" show-overflow-tooltip />
          <el-table-column prop="contactTel" label="联系电话" min-width="140" show-overflow-tooltip />
          <el-table-column prop="modifyTimeDesc" label="更新时间" width="170" show-overflow-tooltip />
          <el-table-column
            prop="reachTimeDesc"
            label="签到时间"
            width="170"
            show-overflow-tooltip
            :formatter="formatter"
          />
          <el-table-column
            prop="signTypeDesc"
            label="签到方式"
            width="120"
            show-overflow-tooltip
            :formatter="formatter"
          />
          <el-table-column
            prop="finishTimeDesc"
            label="完工时间"
            width="170"
            show-overflow-tooltip
            :formatter="formatter"
          />
          <el-table-column
            prop="approveTimeDesc"
            label="审核时间"
            width="170"
            show-overflow-tooltip
            :formatter="formatter"
          />
          <el-table-column label="操作" width="80" fixed="right">
            <template slot-scope="scope">
              <MenuAction
                :scope="scope"
                :menu="getMenuList(scope.row)"
                @view="handleView(scope.row)"
                @dispatch="handleDispatch(scope.row)"
                @return="handleReturn(scope.row)"
                @close="handleClose(scope.row)"
                @edit="handleEdit(scope.row)"
              />
            </template>
          </el-table-column>
        </el-table>

        <Pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="onPageChange"
          padding="20px 20px 0 20px"
        />

        <el-dialog
          custom-class="contentSettingDialog"
          title="批量派发"
          width="850px"
          :visible.sync="batchDispatchDialogVisible"
          :close-on-click-modal="false"
          @close="resetBatchDispatchForm"
        >
          <div style="margin-bottom: 15px; padding: 10px; background: #f5f7fa; border-radius: 4px">
            <span>已选中工单：共 {{ selectedRows.length }} 个</span>
          </div>
          <PublicDispatch
            v-if="batchDispatchDialogVisible && firstSelectedOrderNo"
            :order-no="firstSelectedOrderNo"
            :default-provider-id="firstSelectedProviderId || ''"
            selection-mode="single"
            type="duty"
            @cancel="batchDispatchDialogVisible = false"
          >
            <template slot-scope="{ params }">
              <el-button size="small" @click="batchDispatchDialogVisible = false">取消</el-button>
              <el-button
                size="small"
                @click="submitBatchDispatch(params)"
                :loading="batchDispatchLoading"
                type="primary"
              >
                确认派单
              </el-button>
            </template>
          </PublicDispatch>
        </el-dialog>

        <ExportDialog ref="exportDialog" :tableRules="tableRules" />
      </div>
    </div>
  </div>
</template>

<script>
import { formatter } from '@/utils/util'
import Pagination from '@/components/pagination/index'
import MenuAction from '@/components/menuAction'
import ExportDialog from '@/views/order/components/exportDialog.vue'
import OrderTimePicker from '@/components/OrderTimePicker'
import StatusQuickSearch from '@/views/order/repair/components/StatusQuickSearch.vue'
import PublicDispatch from '@/views/order/publicComponents/publicDispatch'
import {
  dutyOrderPage,
  getDutyCenterList,
  getDutyStationList,
  dutyOrderBatchDispatch,
  orderClose
} from '@/apis/settlementCenter'
import ApiCustomer from '@/apis/customer'

export default {
  name: 'dutyOrderList',
  components: {
    Pagination,
    MenuAction,
    ExportDialog,
    OrderTimePicker,
    StatusQuickSearch,
    PublicDispatch
  },
  props: {},
  data() {
    return {
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        orderNo: '',
        centerId: '',
        stationId: '',
        status: '',
        providerMergeStatus: null,
        abnormalFilter: true,
        timeRange: [],
        beginTime: '',
        endTime: '',
        queryTimeType: 6,
        engineerIds: []
      },
      total: 0,
      tableLoading: false,
      list: [],
      selectedRows: [], // 选中的行
      centerList: [], // 中心列表
      stationList: [], // 工位列表
      statusOptions: [
        { label: '待派单', value: 'READY_DISPATCH' },
        { label: '已取消', value: 'CANCEL' },
        { label: '待接单', value: 'READY_ACCEPT' },
        { label: '已退单', value: 'BACK' },
        { label: '待到达', value: 'READY_REACH' },
        { label: '待完工', value: 'READY_COMPLETE' },
        { label: '待审核', value: 'READY_APPROVE' },
        { label: '已完工', value: 'FINISH' },
        { label: '已作废', value: 'DISCARD' },
        { label: '已关单', value: 'CLOSE' }
      ],
      menuList: [
        {
          label: '查看',
          elIcon: 'view',
          eventName: 'view'
        },
        {
          label: '派发',
          elIcon: 's-promotion',
          eventName: 'dispatch'
        },
        {
          label: '编辑',
          elIcon: 'edit',
          eventName: 'edit'
        },
        {
          label: '退单',
          elIcon: 'close',
          eventName: 'return'
        },
        {
          label: '关单',
          elIcon: 'circle-close',
          eventName: 'close'
        }
      ],
      tableRules: [
        { label: '编号', prop: 'orderNo', showHeader: true },
        { label: '状态', prop: 'statusDesc', showHeader: true },
        { label: '工程师', prop: 'engineerNames', showHeader: true },
        { label: '值守中心', prop: 'centerName', showHeader: true },
        { label: '值守工位', prop: 'stationName', showHeader: true },
        { label: '班次日期', prop: 'dutyDateDesc', showHeader: true },
        { label: '班次时间', prop: 'batchTimeRange', showHeader: true },
        { label: '排班方案', prop: 'schemeName', showHeader: true },
        { label: '值守班次', prop: 'batchName', showHeader: true },
        { label: '预绩效', prop: 'totalScore', showHeader: true },
        { label: '排班计划', prop: 'planName', showHeader: true },
        { label: '实施地址', prop: 'address', showHeader: true },
        { label: '联系人', prop: 'contact', showHeader: true },
        { label: '联系电话', prop: 'contactTel', showHeader: true },
        { label: '更新时间', prop: 'modifyTimeDesc', showHeader: true },
        { label: '签到时间', prop: 'reachTimeDesc', showHeader: true },
        { label: '签到方式', prop: 'signTypeDesc', showHeader: true },
        { label: '完工时间', prop: 'finishTimeDesc', showHeader: true },
        { label: '审核时间', prop: 'approveTimeDesc', showHeader: true }
      ],
      batchDispatchDialogVisible: false,
      batchDispatchLoading: false,
      engineerOptions: [],
      timePickerKey: 0,
      filterTimes: [
        { key: 6, label: '按创建时间' },
        { key: 7, label: '按接单时间' },
        { key: 3, label: '按开始时间' },
        { key: 4, label: '按结束时间' },
        { key: 11, label: '按签到时间' },
        { key: 8, label: '按完工时间' },
        { key: 10, label: '按审核时间' }
      ]
    }
  },
  computed: {
    statusQuickList() {
      return [
        { label: '全部', key: null },
        ...this.statusOptions.map((item) => ({ label: item.label, key: item.value }))
      ]
    },
    // 第一个选中工单的编号（用于 PublicDispatch 组件）
    firstSelectedOrderNo() {
      return this.selectedRows.length > 0 ? this.selectedRows[0].orderNo : ''
    },
    // 第一个选中工单的 providerId 或 centerId（用于默认站点）
    firstSelectedProviderId() {
      if (this.selectedRows.length === 0) return ''
      const firstRow = this.selectedRows[0]
      return firstRow.providerId || firstRow.centerId || ''
    }
  },
  watch: {},
  created() {
    this.getDutyCenterList()
    this.getTableData()
    this.loadEngineerOptions()
  },
  activated() {
    // 如果已选择中心，重新加载工位列表（不清空已选择的工位）
    if (this.listQuery.centerId) {
      this.loadStationList(this.listQuery.centerId)
    }
    this.getTableData()
  },
  methods: {
    handleStatusChange() {
      this.listQuery.providerMergeStatus = null
      this.onSearch()
    },
    formatter,
    handleStatusQuickSearch() {
      this.onSearch()
    },
    handleTimeChange(payload = {}) {
      const { timeRange = [], beginTime = '', endTime = '', queryTimeType } = payload
      this.listQuery.timeRange = timeRange
      this.listQuery.beginTime = beginTime
      this.listQuery.endTime = endTime
      if (queryTimeType !== undefined) {
        this.listQuery.queryTimeType = queryTimeType
      }
      this.onSearch()
    },
    // 获取表格数据
    async getTableData() {
      try {
        this.tableLoading = true
        const params = {
          pageNo: this.listQuery.pageNo,
          pageSize: this.listQuery.pageSize,
          orderNo: this.listQuery.orderNo || '',
          centerId: this.listQuery.centerId || '',
          stationId: this.listQuery.stationId || '',
          status: this.listQuery.status || '',
          providerMergeStatus: this.listQuery.providerMergeStatus || '',
          abnormalFilter: this.listQuery.abnormalFilter,
          beginTime: this.listQuery.beginTime || '',
          endTime: this.listQuery.endTime || '',
          queryTimeType: this.listQuery.queryTimeType || '',
          engineerIds: this.listQuery.engineerIds || []
        }
        const res = await dutyOrderPage(params)
        this.list = res.result || []
        this.total = res.total || 0
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.list = []
        this.total = 0
      } finally {
        this.tableLoading = false
      }
    },
    // 分页
    onPageChange() {
      this.getTableData()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.getTableData()
    },
    // 重置
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        orderNo: '',
        centerId: '',
        stationId: '',
        status: '',
        providerMergeStatus: null,
        abnormalFilter: true,
        timeRange: [],
        beginTime: '',
        endTime: '',
        queryTimeType: 6,
        engineerIds: []
      }
      this.stationList = []
      this.timePickerKey += 1
      this.onSearch()
    },
    // 获取值守中心列表
    async getDutyCenterList() {
      try {
        const result = await getDutyCenterList({ includeChildAll: true })
        if (result && Array.isArray(result)) {
          this.centerList = result.map((item) => ({
            id: item.centerId,
            name: item.centerName
          }))
        } else {
          this.centerList = []
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.centerList = []
      }
    },
    // 加载工位列表（不清空已选择的工位）
    async loadStationList(centerId) {
      if (!centerId) {
        this.stationList = []
        return
      }
      try {
        const result = await getDutyStationList({ centerId, status: 1 })
        if (result && Array.isArray(result)) {
          this.stationList = result.map((item) => ({
            id: item.stationId,
            name: item.stationName
          }))
        } else {
          this.stationList = []
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.stationList = []
      }
    },
    // 中心改变时获取工位列表
    async handleCenterChange(centerId) {
      // 清空工位选择
      this.listQuery.stationId = ''
      // 加载工位列表
      this.loadStationList(centerId)
    },

    // 创建工单
    createDutyOrder() {
      this.$perHistory.push({ key: this.$pathKeys.DutyOrderDetail })
    },
    // 获取菜单列表（根据状态动态显示）
    getMenuList(row) {
      const allMenu = [...this.menuList]
      // 根据状态动态显示菜单
      if (row.status === 'PENDING_DISPATCH') {
        // 待派单状态：可派发、编辑、关单
        return allMenu.filter((item) => ['view', 'dispatch', 'edit', 'close'].includes(item.eventName))
      } else if (row.status === 'PENDING_ACCEPT' || row.status === 'PENDING_ARRIVE') {
        // 待接单/待到达状态：可查看、退单、关单
        return allMenu.filter((item) => ['view', 'return', 'close'].includes(item.eventName))
      } else if (row.status === 'COMPLETED' || row.status === 'CLOSED' || row.status === 'RETURNED') {
        // 已完成/已关单/已退单状态：只可查看
        return allMenu.filter((item) => item.eventName === 'view')
      }
      // 其他状态：可查看、关单
      return allMenu.filter((item) => ['view', 'close'].includes(item.eventName))
    },
    // 批量派发
    handleBatchDispatch() {
      if (this.selectedRows.length === 0) {
        this.$message.warning('请先选择要派发的工单')
        return
      }
      this.batchDispatchDialogVisible = true
    },

    // 加载工程师列表
    async loadEngineerOptions() {
      try {
        const params = {
          pageNo: 1,
          pageSize: 50,
          providerId: this.$store.state.user.orgNumId
        }

        const res = await ApiCustomer.engineerListWithProvider(params)
        this.engineerOptions = res.result || []
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
      } finally {
      }
    },
    // 工程师选项展示
    formatEngineerOption(item) {
      if (!item) {
        return '--'
      }
      const name = item.name || item.userName || '--'
      const phone = item.phone || item.mobile || ''
      const provider = item.providerName || item.centerName || ''
      const descList = [name]
      phone && descList.push(phone)
      provider && descList.push(provider)
      return descList.join(' / ')
    },
    // 重置批量派发表单
    resetBatchDispatchForm() {
      this.batchDispatchDialogVisible = false
      this.batchDispatchLoading = false
    },
    // 提交批量派发
    async submitBatchDispatch(params) {
      if (!params || !params.selectedEngineer || params.selectedEngineer.length === 0) {
        this.$message.warning('请选择工程师')
        return
      }
      if (!params.chargeUserNo) {
        this.$message.warning('请选择负责人')
        return
      }
      const orderNos = this.selectedRows.map((row) => row.orderNo)
      if (orderNos.length === 0) {
        this.$message.warning('请先选择要派发的工单')
        return
      }
      try {
        this.batchDispatchLoading = true
        await dutyOrderBatchDispatch({
          orderNos,
          ownerUserNo: params.chargeUserNo
        })
        this.$message.success('批量派发成功')
        this.batchDispatchDialogVisible = false
        this.selectedRows = []
        this.getTableData()
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.batchDispatchLoading = false
      }
    },
    // 导出
    handleExport() {
      const params = {
        pageNo: 1,
        pageSize: 10000,
        orderNo: this.listQuery.orderNo || undefined,
        centerId: this.listQuery.centerId || undefined,
        stationId: this.listQuery.stationId || undefined,
        status: this.listQuery.status || undefined,
        providerMergeStatus: this.listQuery.providerMergeStatus || undefined,
        abnormalFilter: this.listQuery.abnormalFilter || undefined,
        beginTime: this.listQuery.beginTime || undefined,
        endTime: this.listQuery.endTime || undefined,
        queryTimeType: this.listQuery.queryTimeType || undefined
      }
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/duty/order/custom_export',
        name: '值守工单列表.xlsx',
        params: params
      })
    },
    // 查看
    handleView(row) {
      this.$perHistory.push({
        key: this.$pathKeys.DutyOrderDetail,
        query: { orderNo: row.orderNo, mode: 'view' }
      })
    },
    // 派发
    async handleDispatch(row) {
      await this.$esConfirm({ content: `确定派发工单"${row.orderNo}"吗？` })
      try {
        // TODO: 替换为实际的API接口
        // await dutyOrderDispatch({ orderNo: row.orderNo })

        // 模拟API调用
        await new Promise((resolve) => setTimeout(resolve, 500))

        this.$message.success('派发成功')
        this.getTableData()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 编辑
    handleEdit(row) {
      this.$perHistory.push({
        key: this.$pathKeys.DutyOrderDetail,
        query: { orderId: row.orderNo, mode: 'edit' }
      })
    },
    // 退单
    async handleReturn(row) {
      await this.$esConfirm({ content: `确定退单"${row.orderNo}"吗？` })
      try {
        // TODO: 替换为实际的API接口
        // await dutyOrderReturn({ orderNo: row.orderNo })

        // 模拟API调用
        await new Promise((resolve) => setTimeout(resolve, 500))

        this.$message.success('退单成功')
        this.getTableData()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 关单
    async handleClose(row) {
      await this.$esConfirm({ content: `确定关单"${row.orderNo}"吗？` })
      try {
        // TODO: 替换为实际的API接口
        await orderClose({ orderNo: row.orderNo })
        this.$message.success('关单成功')
        this.getTableData()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 判断行是否可选择：只有待接单、待派单、已退单状态的工单才能被选中
    isRowSelectable(row) {
      return ['READY_ACCEPT', 'READY_DISPATCH', 'BACK'].includes(row.status)
    },
    // 选择变化
    handleSelectionChange(selection) {
      this.selectedRows = selection
    }
  }
}
</script>

<style scoped lang="scss">
.dutyOrderList {
  padding: 0;
  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;
  }
  .action-buttons {
    display: flex;
    gap: 12px;
  }
}
</style>
