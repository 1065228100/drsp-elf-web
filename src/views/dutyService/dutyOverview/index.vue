<!-- 值守视图 -->
<template>
  <div class="main-page contentSetting duty-overview">
    <div class="page-content">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2 class="page-title">值守视图</h2>
      </div>

      <!-- 筛选条件 -->
      <el-form class="filter-bar" :inline="true" size="small" label-position="left" :model="filters">
        <el-form-item label="组织选择：">
          <el-cascader
            v-model="filters.orgId"
            :options="orgTreeData"
            :props="cascaderProps"
            :placeholder="'请选择组织'"
            style="width: 300px"
            clearable
            filterable
            @change="handleOrgChange"
          />
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="filters.includeChildAll">含辖内</el-checkbox>
        </el-form-item>
        <el-form-item label="值守中心：">
          <el-select
            v-model="filters.centerId"
            placeholder="请选择值守中心"
            clearable
            filterable
            style="width: 220px"
            @change="handleCenterChange"
          >
            <el-option v-for="item in centerOptions" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <i class="el-icon-search"></i>
            查询
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 日期导航和导出 -->
      <div class="date-navigation-bar">
        <div class="date-controls">
          <el-date-picker
            v-model="currentMonth"
            type="month"
            placeholder="选择月份"
            format="yyyy-MM"
            value-format="yyyy-MM"
            @change="handleMonthChange"
            style="width: 150px"
          />
          <el-button-group style="margin-left: 10px">
            <el-button @click="handlePrevMonth" icon="el-icon-arrow-left">上月 </el-button>
            <el-button @click="handleNextMonth">下月 <i class="el-icon-arrow-right el-icon--right" /></el-button>
          </el-button-group>
        </div>
        <el-button type="primary" @click="handleExport" :loading="exportLoading">
          <i class="el-icon-download"></i>
          导出表格
        </el-button>
      </div>

      <!-- 数据表格 -->
      <div class="table-container" v-loading="tableLoading">
        <el-table
          :data="tableData"
          border
          stripe
          style="width: 100%"
          :header-cell-style="{ background: '#f5f7fa' }"
          :span-method="handleSpanMethod"
        >
          <el-table-column prop="date" label="日期" width="120" fixed="left" align="center">
            <template slot-scope="scope">
              <div>{{ scope.row.dateDisplay }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="shiftName" label="排班班次" width="100" fixed="left" align="center" />
          <el-table-column
            v-for="station in stationColumns"
            :key="station.id"
            :prop="`station_${station.id}`"
            :label="`${station.name}`"
            min-width="180"
            align="center"
          >
            <template slot-scope="scope">
              <div v-if="scope.row[`station_${station.id}`]" class="station-cell">
                <div class="person-name">{{ scope.row[`station_${station.id}`].personName }}</div>
                <a
                  class="order-no-link"
                  :class="getOrderNoClass(scope.row[`station_${station.id}`].orderMergeStatus)"
                  @click.prevent="handleViewOrder(scope.row[`station_${station.id}`].orderNo)"
                  >{{ scope.row[`station_${station.id}`].orderNo }}
                </a>
              </div>
              <span v-else>--</span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 值守结果分类统计 -->
      <div class="statistics-section">
        <div class="section-title flex-space-between">
          值守结果分类统计
          <el-button type="primary" @click="handleExportResult">
            <i class="el-icon-download"></i>
            导出表格
          </el-button>
        </div>

        <!-- 综合统计 -->
        <div class="summary-cards" v-loading="tableLoading">
          <div class="summary-card card-gray">
            <div class="card-value">{{ summaryStats.batchNum }}</div>
            <div class="card-label">总班次</div>
          </div>
          <div class="summary-card card-green">
            <div class="card-value">{{ summaryStats.engineerNum }}</div>
            <div class="card-label">总人员</div>
          </div>
          <div class="summary-card card-yellow">
            <div class="card-value">{{ summaryStats.stationNum }}</div>
            <div class="card-label">总岗位数</div>
          </div>
          <div class="summary-card card-red">
            <div class="card-value">{{ summaryStats.orderNum }}</div>
            <div class="card-label">总工单数</div>
          </div>
        </div>

        <!-- 统计表格区域 -->
        <div class="statistics-container" v-loading="tableLoading">
          <!-- 按人员统计出勤班次 -->
          <div class="stat-table-wrapper">
            <div class="table-title">按人员统计出勤班次</div>
            <el-table
              :data="personnelStats"
              border
              stripe
              style="width: 100%"
              :header-cell-style="{ background: '#f5f7fa' }"
            >
              <el-table-column prop="personName" label="人员" align="center" min-width="120" />
              <el-table-column prop="shiftCount" label="班次数量" align="center" min-width="120" />
              <el-table-column prop="positionName" label="岗位" align="center" min-width="150" />
            </el-table>
          </div>

          <!-- 按班次统计出勤 -->
          <div class="stat-table-wrapper">
            <div class="table-title">按班次统计出勤</div>
            <el-table
              :data="shiftStats"
              border
              stripe
              style="width: 100%"
              :header-cell-style="{ background: '#f5f7fa' }"
            >
              <el-table-column prop="shiftName" label="班次" align="center" min-width="120" />
              <el-table-column prop="personnelCount" label="人员数量" align="center" min-width="120" />
              <el-table-column prop="totalShifts" label="班次总数" align="center" min-width="120" />
              <el-table-column prop="personnelNames" label="值班人员" align="center" min-width="300">
                <template slot-scope="scope">
                  <span>{{ scope.row.personnelNames }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <!-- 按岗位统计人员出勤 -->
          <div class="stat-table-wrapper">
            <div class="table-title">按岗位统计人员出勤</div>
            <el-table
              :data="positionStats"
              border
              stripe
              style="width: 100%"
              :header-cell-style="{ background: '#f5f7fa' }"
            >
              <el-table-column prop="positionName" label="岗位名称" align="center" min-width="150" />
              <el-table-column prop="personnelCount" label="人员数量" align="center" min-width="120" />
              <el-table-column prop="personnelNames" label="值班人员" align="center" min-width="300">
                <template slot-scope="scope">
                  <span>{{ scope.row.personnelNames }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import ApiCustomer from '@/apis/customer'
import { getDutyCenterList, getDutyViewList, exportDutyOverview, getDutyResultStats } from '@/apis/settlementCenter'
import downLoadFile from '@/utils/downLoadFile'

export default {
  name: 'DutyOverview',
  data() {
    return {
      filters: {
        orgId: null,
        includeChildAll: true,
        centerId: ''
      },
      centerOptions: [],
      stationOptions: [],
      stationColumns: [], // 工位列配置
      currentMonth: dayjs().format('YYYY-MM'),
      tableLoading: false,
      exportLoading: false,
      tableData: [],
      orgTreeData: [], // 组织树数据
      cascaderProps: {
        value: 'id',
        label: 'name',
        children: 'children',
        emitPath: false,
        checkStrictly: true
      },
      // 统计数据
      rawViewItems: [], // 原始数据
      personnelStats: [], // 按人员统计
      shiftStats: [], // 按班次统计
      positionStats: [], // 按岗位统计
      summaryStats: {
        batchNum: 0,
        engineerNum: 0,
        stationNum: 0,
        orderNum: 0
      }
    }
  },
  created() {
    this.loadOrgTree()
    this.loadCenters()
  },
  methods: {
    // 处理单元格合并
    handleSpanMethod({ row, column, rowIndex, columnIndex }) {
      // 只合并日期列（第一列，columnIndex === 0）
      if (columnIndex === 0) {
        // 计算当前日期在表格中出现的次数
        const currentDate = row.date
        let rowspan = 0

        // 查找当前日期在表格中的起始位置
        const startIndex = this.tableData.findIndex((item) => item.date === currentDate)

        // 如果当前行是该日期的第一行
        if (rowIndex === startIndex) {
          // 计算该日期总共有多少行
          rowspan = this.tableData.filter((item) => item.date === currentDate).length
          return {
            rowspan: rowspan,
            colspan: 1
          }
        } else {
          // 其他行隐藏
          return {
            rowspan: 0,
            colspan: 0
          }
        }
      }
      // 其他列不合并
      return {
        rowspan: 1,
        colspan: 1
      }
    },
    handleViewOrder(orderNo) {
      this.$perHistory.push({
        key: this.$pathKeys.DutyOrderDetail,
        query: { orderNo: orderNo, mode: 'view' }
      })
    },

    // 根据 orderMergeStatus 获取工单号样式类
    getOrderNoClass(orderMergeStatus) {
      const status = orderMergeStatus ? String(orderMergeStatus).toUpperCase().trim() : ''
      if (status === 'NOT_FINISH') {
        return 'order-status-not-finish'
      }
      if (status === 'FINISH') {
        return 'order-status-finish'
      }
      return 'order-status-default'
    },
    // 加载组织树数据
    async loadOrgTree() {
      try {
        const res = await ApiCustomer.providerChildTree({})
        const result = res && res.result
        this.orgTreeData = result || []
        // 如果组织树有数据且当前未选择组织，默认选择第一个
        if (this.orgTreeData.length > 0 && !this.filters.orgId) {
          const firstOrg = this.getFirstOrgNode(this.orgTreeData)
          if (firstOrg) {
            this.filters.orgId = firstOrg
            this.handleOrgChange(firstOrg)
          }
        }
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
        this.orgTreeData = []
      }
    },
    // 获取组织树中第一个可选的节点
    getFirstOrgNode(treeData) {
      if (!treeData || treeData.length === 0) return null
      // 递归查找第一个节点
      const findFirst = (nodes) => {
        if (!nodes || nodes.length === 0) return null
        const firstNode = nodes[0]
        // 如果有子节点，继续查找第一个子节点
        // if (firstNode.children && firstNode.children.length > 0) {
        //   const childFirst = findFirst(firstNode.children)
        //   return childFirst || firstNode.id
        // }
        return firstNode.id
      }
      return findFirst(treeData)
    },
    // 加载值守中心列表
    async loadCenters() {
      try {
        const params = {}
        if (this.filters.orgId) {
          params.providerId = this.filters.orgId
        }
        if (this.filters.includeChildAll) {
          params.includeChildAll = true
        }
        const res = await getDutyCenterList(params)
        const list = Array.isArray(res) ? res : res && res.result
        this.centerOptions = (list || []).map((item) => ({
          id: item.centerId || item.id,
          name: item.centerName || item.name
        }))
        // 如果值守中心列表有数据且当前未选择值守中心，默认选择第一个
        if (this.centerOptions.length > 0 && !this.filters.centerId) {
          this.filters.centerId = this.centerOptions[0].id
          this.handleCenterChange(this.centerOptions[0].id)
        }
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 加载工位列表（从接口数据中获取）
    setStationsFromData(stations) {
      if (!stations || !Array.isArray(stations)) {
        this.stationOptions = []
        this.stationColumns = []
        return
      }
      this.stationOptions = stations.map((item) => ({
        id: item.stationId || item.id,
        name: item.stationName || item.name
      }))
      // 设置工位列配置
      this.stationColumns = this.stationOptions
    },
    // 组织选择变化
    handleOrgChange(orgId) {
      this.filters.orgId = orgId
      this.filters.centerId = '' // 重置值守中心
      this.stationOptions = []
      this.stationColumns = []
      this.tableData = []
      this.loadCenters()
    },
    // 值守中心变化
    async handleCenterChange(centerId) {
      this.fetchTableData()
    },
    // 月份变化
    handleMonthChange() {
      this.fetchTableData()
    },
    // 上个月
    handlePrevMonth() {
      this.currentMonth = dayjs(this.currentMonth).subtract(1, 'month').format('YYYY-MM')
      this.fetchTableData()
    },
    // 下个月
    handleNextMonth() {
      this.currentMonth = dayjs(this.currentMonth).add(1, 'month').format('YYYY-MM')
      this.fetchTableData()
    },
    // 查询
    async handleQuery() {
      //   await this.loadCenters()
      this.fetchTableData()
    },
    // 重置
    handleReset() {
      this.filters = {
        orgId: null,
        includeChildAll: true,
        centerId: ''
      }
      this.centerOptions = []
      this.stationOptions = []
      this.stationColumns = []
      this.currentMonth = dayjs().format('YYYY-MM')
      this.tableData = []
      this.rawViewItems = []
      this.resetStatistics()
    },
    // 获取表格数据
    async fetchTableData() {
      if (!this.filters.centerId) {
        this.tableData = []
        this.stationOptions = []
        this.stationColumns = []
        this.rawViewItems = []
        this.resetStatistics()
        return
      }
      try {
        this.tableLoading = true
        const params = {
          centerId: this.filters.centerId,
          month: dayjs(this.currentMonth).startOf('month').valueOf()
        }

        // 并行请求表格数据和统计数据
        let viewRes = null
        let statsRes = null

        try {
          viewRes = await getDutyViewList(params)
        } catch (error) {
          console.error('获取表格数据失败:', error)
          error && error.errMsg && this.$message.error(error.errMsg)
        }

        try {
          statsRes = await getDutyResultStats(params)
        } catch (error) {
          console.error('获取统计数据失败:', error)
          // 统计接口失败不影响主流程，静默处理
        }

        // 处理表格数据
        // ajax.js 成功时返回的是 res.data.data，所以 viewRes 直接就是数据对象
        // 也可能返回 { code: 0, data: {...} } 格式，需要兼容两种情况
        let viewData = null
        if (viewRes) {
          // 如果返回的是 { code: 0, data: {...} } 格式
          if (viewRes.code === 0 && viewRes.data) {
            viewData = viewRes.data
          }
          // 如果直接返回数据对象 { stations: [...], viewItems: [...] }
          else if (viewRes.stations !== undefined || viewRes.viewItems !== undefined) {
            viewData = viewRes
          }
          // 如果返回的是 { result: {...} } 格式
          else if (viewRes.result) {
            viewData = viewRes.result
          }
        }

        if (viewData) {
          const { stations = [], viewItems = [] } = viewData

          // 设置工位列表
          this.setStationsFromData(stations)

          // 保存原始数据用于统计
          this.rawViewItems = viewItems

          // 处理数据：将接口返回的数据转换为表格需要的格式
          this.processTableData(viewItems)
        } else {
          this.tableData = []
          this.stationOptions = []
          this.stationColumns = []
          this.rawViewItems = []
          // 只有在明确返回错误码时才显示错误信息
          if (viewRes && viewRes.code !== undefined && viewRes.code !== 0) {
            const errorMsg = viewRes.msg || '获取数据失败'
            this.$message.error(errorMsg)
          }
        }

        // 处理统计数据
        if (statsRes && (statsRes.code === 0 || statsRes.code === undefined)) {
          const statsData = statsRes.data || statsRes.result || statsRes
          this.processStatisticsData(statsData)
        } else {
          // 如果统计接口失败，使用原有计算方法
          if (viewData) {
            const { stations = [], viewItems = [] } = viewData
            this.calculateStatistics(viewItems, stations)
          } else {
            this.resetStatistics()
          }
        }
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
        this.tableData = []
        this.stationOptions = []
        this.stationColumns = []
        this.rawViewItems = []
        this.resetStatistics()
      } finally {
        this.tableLoading = false
      }
    },
    // 处理表格数据
    processTableData(viewItems) {
      // 新接口数据结构：
      // {
      //   stations: [{ stationId, stationName }],
      //   viewItems: [
      //     {
      //       dutyDate: "时间戳",
      //       batchItems: [
      //         {
      //           batchId, batchName, startTime, endTime, crossDay, desc,
      //           orderItems: [{ orderNo, stationId, engineers, engineerNameDesc }]
      //         }
      //       ]
      //     }
      //   ]
      // }

      const tableRows = []
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

      // 如果没有数据，生成当前月的空数据
      if (!viewItems || viewItems.length === 0) {
        const monthStart = dayjs(this.currentMonth).startOf('month')
        const monthEnd = dayjs(this.currentMonth).endOf('month')
        let currentDate = monthStart
        while (currentDate.isBefore(monthEnd) || currentDate.isSame(monthEnd, 'day')) {
          const dateStr = currentDate.format('YYYY-MM-DD')
          const dayOfWeek = currentDate.day()
          const dateDisplay = `${currentDate.date()} ${weekdays[dayOfWeek]}`

          const defaultShifts = ['早班', '中班', '晚班']
          defaultShifts.forEach((shiftName) => {
            const row = {
              date: dateStr,
              dateDisplay,
              shiftName,
              dateObj: currentDate.format('YYYY-MM-DD')
            }
            this.stationColumns.forEach((station) => {
              row[`station_${station.id}`] = null
            })
            tableRows.push(row)
          })
          currentDate = currentDate.add(1, 'day')
        }
      } else {
        // 处理 viewItems 数据
        viewItems.forEach((viewItem) => {
          const dutyDate = viewItem.dutyDate
          if (!dutyDate) return

          // 将时间戳转换为日期对象
          const dateObj = dayjs(Number(dutyDate))
          if (!dateObj.isValid()) return

          const dayOfWeek = dateObj.day()
          const dateDisplay = `${dateObj.date()} ${weekdays[dayOfWeek]}`

          const batchItems = viewItem.batchItems || []

          // 按班次分组处理
          batchItems.forEach((batch) => {
            const batchName = batch.batchName || '--'
            const orderItems = batch.orderItems || []

            const row = {
              date: dateObj.format('YYYY-MM-DD'),
              dateDisplay,
              shiftName: batchName,
              dateObj: dateObj.format('YYYY-MM-DD'),
              dutyDate: dutyDate // 保存原始时间戳用于排序
            }

            // 处理工位数据：从 batch.orderItems 中查找对应 stationId 的订单
            this.stationColumns.forEach((station) => {
              // 查找该工位的订单项
              const stationOrderItems = orderItems.filter((order) => {
                const orderStationId = order.stationId
                return orderStationId && String(orderStationId) === String(station.id)
              })

              if (stationOrderItems.length > 0) {
                // 取第一个订单
                const orderItem = stationOrderItems[0]
                const engineers = orderItem.engineers || []

                if (engineers && engineers.length > 0) {
                  // 如果有工程师信息，显示第一个工程师
                  const engineer = engineers[0]
                  row[`station_${station.id}`] = {
                    personName:
                      engineer.name || engineer.userName || engineer.engineerName || orderItem.engineerNameDesc || '--',
                    code: engineer.userNo ? String(engineer.userNo) : engineer.id ? String(engineer.id) : '',
                    phone: engineer.phone || '',
                    orderNo: orderItem.orderNo || '',
                    orderMergeStatus: orderItem.orderMergeStatus || ''
                  }
                } else if (orderItem.engineerNameDesc) {
                  // 如果没有工程师数组但有 engineerNameDesc，使用它
                  row[`station_${station.id}`] = {
                    personName: orderItem.engineerNameDesc,
                    code: '',
                    phone: '',
                    orderNo: orderItem.orderNo || '',
                    orderMergeStatus: orderItem.orderMergeStatus || ''
                  }
                } else {
                  // 有订单但没有工程师信息
                  row[`station_${station.id}`] = {
                    personName: '--',
                    code: '',
                    phone: '',
                    orderNo: orderItem.orderNo || '',
                    orderMergeStatus: orderItem.orderMergeStatus || ''
                  }
                }
              } else {
                row[`station_${station.id}`] = null
              }
            })

            tableRows.push(row)
          })
        })
      }

      // 按日期和班次排序
      tableRows.sort((a, b) => {
        // 先按日期排序
        if (a.date !== b.date) {
          return a.date.localeCompare(b.date)
        }
        // 再按班次排序（早班、中班、晚班）
        const shiftOrder = { 早班: 1, 中班: 2, 晚班: 3 }
        const orderA = shiftOrder[a.shiftName] || 999
        const orderB = shiftOrder[b.shiftName] || 999
        return orderA - orderB
      })

      this.tableData = tableRows
    },
    // 重置统计数据
    resetStatistics() {
      this.personnelStats = []
      this.shiftStats = []
      this.positionStats = []
      this.summaryStats = {
        batchNum: 0,
        engineerNum: 0,
        stationNum: 0,
        orderNum: 0
      }
    },
    // 生成唯一工程师标识
    getEngineerIdentity(engineer) {
      if (!engineer) return ''
      const identity =
        engineer.id ||
        engineer.userId ||
        engineer.userNo ||
        engineer.engineerId ||
        engineer.personId ||
        engineer.jobNo ||
        engineer.phone ||
        engineer.mobile ||
        engineer.name ||
        engineer.userName ||
        engineer.personName ||
        engineer.engineerName ||
        ''
      return identity ? String(identity) : ''
    },
    // 规范化岗位名称
    normalizePositionNames(value) {
      if (!value) return ''
      if (Array.isArray(value)) {
        return value.filter(Boolean).join('、')
      }
      return String(value)
    },
    // 构建工程师与岗位的映射
    buildEngineerStationMap(stationStats) {
      const map = new Map()
      if (!Array.isArray(stationStats)) return map
      stationStats.forEach((station) => {
        const stationName = station.stationName || station.positionName || station.name || ''
        const engineers = station.engineers || []
        engineers.forEach((engineer) => {
          const key = this.getEngineerIdentity(engineer)
          if (!key) return
          if (!map.has(key)) {
            map.set(key, new Set())
          }
          if (stationName) {
            map.get(key).add(stationName)
          }
        })
      })
      return map
    },
    // 处理统计接口返回的数据
    processStatisticsData(statsData) {
      if (!statsData) {
        this.resetStatistics()
        return
      }

      // 处理班次统计 (batchStats -> shiftStats)
      const batchStats = statsData.batchStats || []
      this.shiftStats = batchStats
        .map((batch) => {
          const engineers = batch.engineers || []
          const engineerNames = engineers
            .map((eng) => {
              return eng.name || eng.userName || eng.personName || eng.engineerName || ''
            })
            .filter((name) => name && name !== '--')
          return {
            shiftName: batch.batchName || '--',
            personnelCount: batch.engineerNum !== undefined ? batch.engineerNum : engineerNames.length,
            totalShifts: batch.batchNum || 0,
            personnelNames: engineerNames.length > 0 ? engineerNames.join('、') : '--'
          }
        })
        .sort((a, b) => {
          const order = { 早班: 1, 中班: 2, 晚班: 3 }
          return (order[a.shiftName] || 999) - (order[b.shiftName] || 999)
        })

      // 处理人员统计 (engineerStats -> personnelStats)
      const engineerStats = statsData.engineerStats || []
      const engineerStationMap = this.buildEngineerStationMap(statsData.stationStats || [])
      this.personnelStats = engineerStats
        .map((engineer) => {
          const engineerKey = this.getEngineerIdentity(engineer)
          const derivedPosition =
            this.normalizePositionNames(engineer.positionNames) ||
            this.normalizePositionNames(engineer.stationNames) ||
            (engineerKey && engineerStationMap.has(engineerKey)
              ? Array.from(engineerStationMap.get(engineerKey)).join('、')
              : '')
          const positionName =
            engineer.positionName ||
            engineer.stationName ||
            engineer.position ||
            engineer.positionDesc ||
            engineer.stationDesc ||
            derivedPosition ||
            '--'
          return {
            personName: engineer.name || engineer.userName || engineer.personName || engineer.engineerName || '--',
            shiftCount: engineer.shiftCount !== undefined ? engineer.shiftCount : engineer.batchNum || 0,
            positionName
          }
        })
        .sort((a, b) => {
          if (a.positionName !== b.positionName) {
            return a.positionName.localeCompare(b.positionName)
          }
          return a.personName.localeCompare(b.personName)
        })

      // 处理岗位统计 (stationStats -> positionStats)
      const stationStats = statsData.stationStats || []
      this.positionStats = stationStats
        .map((station) => {
          const engineers = station.engineers || []
          const engineerNames = engineers
            .map((eng) => {
              return eng.name || eng.userName || eng.personName || eng.engineerName || ''
            })
            .filter((name) => name && name !== '--')
          return {
            positionName: `${station.stationName || '--'}`,
            personnelCount: station.engineerNum !== undefined ? station.engineerNum : engineerNames.length,
            personnelNames: engineerNames.length > 0 ? engineerNames.join('、') : '--'
          }
        })
        .sort((a, b) => a.positionName.localeCompare(b.positionName))

      // 处理综合统计 - 直接使用接口返回的字段
      this.summaryStats = {
        batchNum: statsData.batchNum || 0,
        engineerNum: statsData.engineerNum || 0,
        stationNum: statsData.stationNum || 0,
        orderNum: statsData.orderNum || 0
      }
    },
    // 计算统计数据
    calculateStatistics(viewItems, stations) {
      if (!viewItems || viewItems.length === 0 || !stations || stations.length === 0) {
        this.resetStatistics()
        return
      }

      // 初始化数据结构
      const personnelMap = new Map() // 人员统计: { personId: { personName, shiftCount, positionName } }
      const shiftMap = new Map() // 班次统计: { shiftName: { personnelSet, totalShifts } }
      const positionMap = new Map() // 岗位统计: { positionId: { positionName, personnelSet } }
      const workOrderSet = new Set() // 工单集合

      // 遍历原始数据
      viewItems.forEach((viewItem) => {
        const batchItems = viewItem.batchItems || []

        // 处理班次数据
        batchItems.forEach((batch) => {
          const shiftName = batch.batchName || '--'
          const orderItems = batch.orderItems || [] // orderItems 在 batch 中

          if (!shiftMap.has(shiftName)) {
            shiftMap.set(shiftName, {
              shiftName,
              personnelSet: new Set(),
              totalShifts: 0
            })
          }
          const shiftData = shiftMap.get(shiftName)
          shiftData.totalShifts++

          // 处理工位数据
          stations.forEach((station) => {
            const stationId = station.stationId || station.id
            const stationName = station.stationName || station.name
            const positionName = `${stationName}`

            // 查找该工位的订单项
            const stationOrderItems = orderItems.filter((order) => {
              const orderStationId = order.stationId
              return orderStationId && String(orderStationId) === String(stationId)
            })

            if (stationOrderItems.length > 0) {
              // 记录工单
              stationOrderItems.forEach((order) => {
                if (order.orderNo) {
                  workOrderSet.add(order.orderNo)
                }
              })

              // 处理工程师数据
              stationOrderItems.forEach((order) => {
                const engineers = order.engineers || []

                if (engineers && engineers.length > 0) {
                  engineers.forEach((engineer) => {
                    const personId = engineer.id || engineer.userId || engineer.userNo
                    const personName =
                      engineer.name || engineer.userName || engineer.engineerName || order.engineerNameDesc || '--'

                    if (!personName || personName === '--') return

                    // 统计人员（按人员和岗位组合）
                    const personKey = personId ? `${personId}_${stationId}` : `${personName}_${stationId}`
                    if (!personnelMap.has(personKey)) {
                      personnelMap.set(personKey, {
                        personId,
                        personName,
                        shiftCount: 0,
                        positionName
                      })
                    }
                    const personnelData = personnelMap.get(personKey)
                    personnelData.shiftCount++

                    // 统计班次人员
                    shiftData.personnelSet.add(personName)

                    // 统计岗位人员
                    if (!positionMap.has(stationId)) {
                      positionMap.set(stationId, {
                        positionId: stationId,
                        positionName,
                        personnelSet: new Set()
                      })
                    }
                    const positionData = positionMap.get(stationId)
                    positionData.personnelSet.add(personName)
                  })
                } else if (order.engineerNameDesc) {
                  // 如果没有工程师数组但有 engineerNameDesc，使用它
                  const personName = order.engineerNameDesc
                  const personKey = `${personName}_${stationId}`

                  if (!personnelMap.has(personKey)) {
                    personnelMap.set(personKey, {
                      personId: null,
                      personName,
                      shiftCount: 0,
                      positionName
                    })
                  }
                  const personnelData = personnelMap.get(personKey)
                  personnelData.shiftCount++

                  // 统计班次人员
                  shiftData.personnelSet.add(personName)

                  // 统计岗位人员
                  if (!positionMap.has(stationId)) {
                    positionMap.set(stationId, {
                      positionId: stationId,
                      positionName,
                      personnelSet: new Set()
                    })
                  }
                  const positionData = positionMap.get(stationId)
                  positionData.personnelSet.add(personName)
                }
              })
            }
          })
        })
      })

      // 转换为数组格式
      // 1. 按人员统计
      this.personnelStats = Array.from(personnelMap.values()).sort((a, b) => {
        if (a.positionName !== b.positionName) {
          return a.positionName.localeCompare(b.positionName)
        }
        return a.personName.localeCompare(b.personName)
      })

      // 2. 按班次统计
      this.shiftStats = Array.from(shiftMap.values())
        .map((item) => ({
          shiftName: item.shiftName,
          personnelCount: item.personnelSet.size,
          totalShifts: item.totalShifts,
          personnelNames: Array.from(item.personnelSet).join('、')
        }))
        .sort((a, b) => {
          const order = { 早班: 1, 中班: 2, 晚班: 3 }
          return (order[a.shiftName] || 999) - (order[b.shiftName] || 999)
        })

      // 3. 按岗位统计
      this.positionStats = Array.from(positionMap.values())
        .map((item) => ({
          positionName: item.positionName,
          personnelCount: item.personnelSet.size,
          personnelNames: Array.from(item.personnelSet).join('、')
        }))
        .sort((a, b) => a.positionName.localeCompare(b.positionName))

      // 4. 综合统计
      this.summaryStats = {
        batchNum: Array.from(shiftMap.values()).reduce((sum, item) => sum + item.totalShifts, 0),
        engineerNum: personnelMap.size,
        stationNum: positionMap.size,
        orderNum: workOrderSet.size
      }
    },
    // 导出表格
    async handleExport() {
      if (!this.filters.centerId) {
        this.$message.warning('请先选择值守中心')
        return
      }
      try {
        this.exportLoading = true
        const params = {
          centerId: this.filters.centerId,
          month: dayjs(this.currentMonth).startOf('month').valueOf(),
          includeChildAll: this.filters.includeChildAll
        }
        if (this.filters.orgId) {
          params.providerId = this.filters.orgId
        }
        const url = '/api/drsp_elf/duty/view/export'
        const fileName = `值守视图_${this.currentMonth}.xlsx`
        await downLoadFile(url, fileName, 'POST', params)
        this.$message.success('导出成功')
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.exportLoading = false
      }
    },
    // 导出结果分类统计
    async handleExportResult() {
      const params = {
        centerId: this.filters.centerId,
        month: dayjs(this.currentMonth).startOf('month').valueOf(),
        includeChildAll: this.filters.includeChildAll
      }
      if (this.filters.orgId) {
        params.providerId = this.filters.orgId
      }
      const url = '/api/drsp_elf/duty/view/stat/export'
      const fileName = `值守结果分类统计_${this.currentMonth}.xlsx`
      await downLoadFile(url, fileName, 'POST', params)
      this.$message.success('导出成功')
    }
  }
}
</script>

<style scoped lang="scss">
.duty-overview {
  height: 100%;
  overflow: auto;
  .page-content {
    width: 100%;
    padding: 20px;
    box-sizing: border-box;
    background: #f6f8fb;
    min-height: calc(100vh - 140px);
  }
}

.page-header {
  margin-bottom: 20px;
  .page-title {
    font-size: 18px;
    font-weight: 600;
    color: #1f2f3d;
    margin: 0;
  }
}

.filter-bar {
  background: #fff;
  padding: 16px;
  border-radius: 4px;
  margin-bottom: 16px;
  .el-form-item {
    margin-bottom: 0;
  }
}

.date-navigation-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 16px;
  border-radius: 4px;
  margin-bottom: 16px;
  .date-controls {
    display: flex;
    align-items: center;
  }
}

.table-container {
  background: #fff;
  padding: 16px;
  border-radius: 4px;
}

.station-cell {
  .person-name {
    font-weight: 500;
    color: #1f2f3d;
    margin-bottom: 4px;
  }
  .person-code {
    font-size: 12px;
    color: #909399;
  }
  .order-no-link {
    text-decoration: none !important;
    cursor: pointer;
    &:hover {
      text-decoration: underline !important;
    }
    // 根据状态设置颜色（作为后备，内联样式会覆盖）
    &.order-status-not-finish {
      color: #007bff;
    }
    &.order-status-finish {
      color: #0eaca1;
    }
    &.order-status-default {
      color: #409eff;
    }
  }
}

/deep/ .el-table {
  .el-table__header {
    th {
      background: #f5f7fa;
      color: #606266;
      font-weight: 600;
    }
  }
  .el-table__body {
    tr {
      &:nth-child(even) {
        background: #fafafa;
      }
    }
    // 确保工单号链接颜色能够正确应用
    .order-no-link {
      text-decoration: none !important;
      &:hover {
        text-decoration: underline !important;
      }
    }
  }
}

.statistics-section {
  margin-top: 16px;
  .section-title {
    font-size: 18px;
    font-weight: 600;
    color: #1f2f3d;
    margin-bottom: 16px;
    padding: 16px;
    background: #fff;
    border-radius: 4px;
  }
}

.summary-cards {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  .summary-card {
    flex: 1;
    background: #fff;
    padding: 24px;
    border-radius: 4px;
    text-align: center;
    .card-value {
      font-size: 32px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .card-label {
      font-size: 14px;
      color: #606266;
    }
    &.card-gray {
      background: #f5f7fa;
      .card-value {
        color: #606266;
      }
    }
    &.card-green {
      background: #f0f9ff;
      .card-value {
        color: #67c23a;
      }
    }
    &.card-yellow {
      background: #fef9e7;
      .card-value {
        color: #e6a23c;
      }
    }
    &.card-red {
      background: #fef0f0;
      .card-value {
        color: #f56c6c;
      }
    }
  }
}

.statistics-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  .stat-table-wrapper {
    background: #fff;
    padding: 16px;
    border-radius: 4px;
    .table-title {
      font-size: 16px;
      font-weight: 600;
      color: #1f2f3d;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #ebeef5;
    }
  }
}
</style>
