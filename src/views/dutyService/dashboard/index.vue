<!-- 值守看板 -->
<template>
  <div class="main-page contentSetting duty-dashboard">
    <div class="page-content">
      <div class="dashboard-header">
        <div class="dashboard-title">值守看板</div>
        <div class="dashboard-subtitle">值守工单统计与排班计划概览</div>
      </div>

      <el-form class="filter-bar" :inline="true" size="small" label-position="left" label-width="82px" :model="filters">
        <el-form-item label="值守中心：">
          <el-select
            v-model="filters.centerId"
            placeholder="请选择值守中心"
            clearable
            filterable
            @change="handleCenterChange"
          >
            <el-option v-for="item in centerOptions" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="工位：">
          <el-select
            v-model="filters.stationId"
            placeholder="请选择工位"
            clearable
            filterable
            :disabled="!filters.centerId"
            @change="handleStationChange"
          >
            <el-option v-for="item in stationOptions" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchBoardStat" :loading="statLoading">
            <i class="el-icon-refresh"></i>
            刷新数据
          </el-button>
        </el-form-item>
      </el-form>

      <div class="stat-card-wrapper" v-loading="statLoading">
        <div class="stat-card" v-for="card in statCards" :key="card.key">
          <div class="stat-value">{{ card.value }}</div>
          <div class="stat-label">{{ card.label }}</div>
          <div class="stat-rate" v-if="card.rate">{{ card.rate }}</div>
        </div>
      </div>

      <div class="dashboard-body" v-loading="statLoading">
        <div class="calendar-panel panel">
          <div class="panel-header">
            <div class="panel-title">日历视图</div>
            <div class="panel-actions">
              <el-button-group>
                <el-button size="mini" @click="handlePrevMonth">上个月</el-button>
                <el-button size="mini" @click="goToday">今天</el-button>
                <el-button size="mini" @click="handleNextMonth">下个月</el-button>
              </el-button-group>
            </div>
          </div>
          <div class="calendar-header">
            <div class="calendar-month">{{ currentMonthLabel }}</div>
          </div>
          <div class="calendar-weekdays">
            <div class="weekday" v-for="day in weekdayLabels" :key="day">{{ day }}</div>
          </div>
          <div class="calendar-grid">
            <div class="calendar-row" v-for="(row, rowIndex) in calendarRows" :key="rowIndex">
              <div
                class="calendar-cell"
                v-for="cell in row"
                :key="cell.date"
                :class="{
                  'is-out': !cell.inCurrentMonth,
                  'is-today': cell.isToday
                }"
              >
                <div class="day-number">{{ cell.displayDay }}</div>
                <div class="day-value">{{ cell.value }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="plan-panel panel">
          <div class="panel-header">
            <div class="panel-title">排班计划信息</div>
          </div>
          <div class="plan-info">
            <div class="plan-name">
              <span>{{ planInfoDisplay.planName }}</span>
              <el-tag size="mini" effect="plain" :type="planStatusType">{{ planInfoDisplay.statusText }}</el-tag>
            </div>
            <ul class="plan-info-list">
              <li>
                <span class="label">创建时间：</span>
                <span class="value">{{ planInfoDisplay.createTime }}</span>
              </li>
              <li>
                <span class="label">创建人：</span>
                <span class="value">{{ planInfoDisplay.creator }}</span>
              </li>
              <li>
                <span class="label">下次更新：</span>
                <span class="value">{{ planInfoDisplay.nextUpdateTime }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import { getDutyCenterList, getDutyStationList, getDutyBoardStat } from '@/apis/settlementCenter'

export default {
  name: 'dashboard',
  data() {
    return {
      filters: {
        centerId: '',
        stationId: ''
      },
      centerOptions: [],
      stationOptions: [],
      statLoading: false,
      summaryStat: {
        totalCount: 0,
        processingCount: 0,
        processingRate: 0,
        completedCount: 0,
        completedRate: 0,
        overdueCount: 0,
        overdueRate: 0
      },
      calendarStats: [],
      planInfo: {},
      currentMonth: dayjs().startOf('month').format('YYYY-MM-DD'),
      weekdayLabels: ['日', '一', '二', '三', '四', '五', '六']
    }
  },
  computed: {
    statCards() {
      return [
        {
          key: 'total',
          label: '总工单数',
          value: this.formatNumber(this.summaryStat.totalCount)
        },
        {
          key: 'inProgress',
          label: '进行中',
          value: this.formatNumber(this.summaryStat.processingCount),
          rate: this.formatPercent(this.summaryStat.processingRate)
        },
        {
          key: 'completed',
          label: '已完成',
          value: this.formatNumber(this.summaryStat.completedCount),
          rate: this.formatPercent(this.summaryStat.completedRate)
        },
        {
          key: 'overdue',
          label: '已逾期',
          value: this.formatNumber(this.summaryStat.overdueCount),
          rate: this.formatPercent(this.summaryStat.overdueRate)
        }
      ]
    },
    currentMonthLabel() {
      return dayjs(this.currentMonth).format('YYYY 年 MM 月')
    },
    calendarMap() {
      const map = {}
      ;(this.calendarStats || []).forEach((item) => {
        if (!item) return
        const dateStr = this.normalizeDate(item.date || item.statDate || item.day)
        if (!dateStr) return
        const value = this.pickFirstNumber(item, ['count', 'value', 'orderCount'], 0)
        map[dateStr] = Number(value) || 0
      })
      return map
    },
    calendarRows() {
      const rows = []
      const current = dayjs(this.currentMonth)
      const monthStart = current.startOf('month')
      const startOffset = monthStart.day()
      let cursor = monthStart.subtract(startOffset, 'day')
      for (let i = 0; i < 6; i++) {
        const row = []
        for (let j = 0; j < 7; j++) {
          const dateStr = cursor.format('YYYY-MM-DD')
          row.push({
            date: dateStr,
            displayDay: cursor.date(),
            inCurrentMonth: cursor.month() === monthStart.month(),
            value: this.calendarMap[dateStr] !== undefined ? this.calendarMap[dateStr] : 0,
            isToday: dateStr === dayjs().format('YYYY-MM-DD')
          })
          cursor = cursor.add(1, 'day')
        }
        rows.push(row)
      }
      return rows
    },
    planInfoDisplay() {
      const info = this.planInfo || {}
      return {
        planName: info.planName || info.name || '--',
        createTime: this.formatDate(info.createTime || info.createdAt),
        creator: info.creator || info.createUser || info.createdBy || '--',
        nextUpdateTime: this.formatDate(info.nextUpdateTime || info.nextRefreshTime),
        statusText: this.formatPlanStatus(info.status)
      }
    },
    planStatusType() {
      const planStatus = (this.planInfo && this.planInfo.status) || ''
      const status = planStatus.toUpperCase()
      if (status === 'ENABLED' || status === 'ACTIVE' || status === 'ONLINE') {
        return 'success'
      }
      if (status === 'DISABLED' || status === 'INACTIVE' || status === 'OFFLINE') {
        return 'info'
      }
      return 'warning'
    }
  },
  created() {
    this.loadCenters()
    this.fetchBoardStat()
  },
  methods: {
    async loadCenters() {
      try {
        const res = await getDutyCenterList({ includeChildAll: true })
        const list = Array.isArray(res) ? res : res && res.result
        this.centerOptions = (list || []).map((item) => ({
          id: item.centerId || item.id,
          name: item.centerName || item.name
        }))
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async loadStations(centerId) {
      if (!centerId) {
        this.stationOptions = []
        return
      }
      try {
        const res = await getDutyStationList({ centerId, status: 1 })
        const list = Array.isArray(res) ? res : res && res.result
        this.stationOptions = (list || []).map((item) => ({
          id: item.stationId || item.id,
          name: item.stationName || item.name
        }))
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
        this.stationOptions = []
      }
    },
    handleCenterChange(value) {
      this.filters.stationId = ''
      this.loadStations(value)
      this.fetchBoardStat()
    },
    handleStationChange() {
      this.fetchBoardStat()
    },
    handlePrevMonth() {
      this.currentMonth = dayjs(this.currentMonth).subtract(1, 'month').format('YYYY-MM-DD')
      this.fetchBoardStat()
    },
    handleNextMonth() {
      this.currentMonth = dayjs(this.currentMonth).add(1, 'month').format('YYYY-MM-DD')
      this.fetchBoardStat()
    },
    goToday() {
      this.currentMonth = dayjs().startOf('month').format('YYYY-MM-DD')
      this.fetchBoardStat()
    },
    async fetchBoardStat() {
      try {
        this.statLoading = true
        const params = {
          centerId: this.filters.centerId || undefined,
          stationId: this.filters.stationId || undefined,
          month: dayjs(this.currentMonth).format('YYYY-MM')
        }
        const res = await getDutyBoardStat(params)
        const result = (res && res.result) || res || {}
        const summary = result.summary || result
        this.summaryStat = {
          totalCount: this.pickFirstNumber(summary, ['totalOrderCount', 'totalCount', 'total']),
          processingCount: this.pickFirstNumber(summary, ['processingCount', 'processing', 'inProgressCount']),
          processingRate: this.pickFirstNumber(summary, ['processingRate', 'inProgressRate']),
          completedCount: this.pickFirstNumber(summary, ['completedCount', 'completeCount']),
          completedRate: this.pickFirstNumber(summary, ['completedRate', 'completeRate']),
          overdueCount: this.pickFirstNumber(summary, ['overdueCount', 'timeoutCount']),
          overdueRate: this.pickFirstNumber(summary, ['overdueRate', 'timeoutRate'])
        }
        this.calendarStats = result.calendarStats || result.calendarList || result.calendar || []
        this.planInfo = result.planInfo || result.plan || {}
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.statLoading = false
      }
    },
    pickFirstNumber(source = {}, keys = [], fallback = 0) {
      for (const key of keys) {
        if (source[key] !== undefined && source[key] !== null) {
          return Number(source[key]) || 0
        }
      }
      return fallback
    },
    normalizeDate(date) {
      if (!date) return ''
      const parsed = dayjs(date)
      return parsed.isValid() ? parsed.format('YYYY-MM-DD') : ''
    },
    formatNumber(value) {
      const num = Number(value)
      return Number.isFinite(num) ? num : 0
    },
    formatPercent(value) {
      if (value === undefined || value === null || value === '') return '--'
      if (typeof value === 'string' && value.includes('%')) {
        return value
      }
      const num = Number(value)
      if (Number.isNaN(num)) return '--'
      const normalized = Math.abs(num) <= 1 ? num * 100 : num
      return `${Math.round(normalized)}%`
    },
    formatDate(value, format = 'YYYY-MM-DD HH:mm') {
      if (!value) return '--'
      const parsed = dayjs(value)
      return parsed.isValid() ? parsed.format(format) : '--'
    },
    formatPlanStatus(status) {
      if (!status) return '未启用'
      const map = {
        ENABLED: '已启用',
        ACTIVE: '已启用',
        ONLINE: '已启用',
        DISABLED: '未启用',
        INACTIVE: '未启用',
        OFFLINE: '未启用'
      }
      return map[status.toUpperCase()] || status
    }
  }
}
</script>

<style scoped lang="less">
.duty-dashboard {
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

.dashboard-header {
  .dashboard-title {
    font-size: 18px;
    font-weight: 600;
    color: #1f2f3d;
  }
  .dashboard-subtitle {
    color: #909399;
    margin-top: 4px;
  }
}

.filter-bar {
  margin: 16px 0 24px;
  .el-form-item {
    margin-bottom: 0;
  }
  .el-select {
    width: 220px;
  }
}

.stat-card-wrapper {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 110px;
  .stat-value {
    font-size: 32px;
    font-weight: 600;
    color: #1f2f3d;
  }
  .stat-label {
    margin-top: 8px;
    color: #606266;
  }
  .stat-rate {
    margin-top: 4px;
    color: #409eff;
    font-weight: 600;
  }
}

.dashboard-body {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

.panel {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.04);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  .panel-title {
    font-weight: 600;
    font-size: 16px;
    color: #1f2f3d;
  }
}

.calendar-month {
  font-size: 20px;
  font-weight: 600;
  color: #1f2f3d;
  margin-bottom: 12px;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  color: #909399;
  margin-bottom: 8px;
}

.calendar-grid {
  .calendar-row {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
  }
}

.calendar-cell {
  border: 1px solid #f0f2f5;
  min-height: 72px;
  padding: 8px;
  text-align: center;
  transition: background 0.2s;
  .day-number {
    font-weight: 600;
    color: #1f2f3d;
  }
  .day-value {
    margin-top: 8px;
    color: #409eff;
    font-size: 16px;
    font-weight: 600;
  }
  &.is-out {
    background: #fafafa;
    color: #c0c4cc;
    .day-number,
    .day-value {
      color: #c0c4cc;
    }
  }
  &.is-today {
    border-color: #409eff;
    box-shadow: 0 0 0 1px rgba(64, 158, 255, 0.4) inset;
  }
}

.plan-info {
  .plan-name {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 16px;
    font-weight: 600;
    color: #1f2f3d;
    margin-bottom: 16px;
  }
}

.plan-info-list {
  list-style: none;
  padding: 0;
  margin: 0;
  li {
    display: flex;
    margin-bottom: 12px;
    color: #606266;
    .label {
      width: 90px;
      color: #909399;
    }
    .value {
      flex: 1;
    }
  }
}

@media (max-width: 1200px) {
  .stat-card-wrapper {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dashboard-body {
    grid-template-columns: 1fr;
  }
}
</style>
