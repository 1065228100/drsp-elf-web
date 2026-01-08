<!-- 排班计划预览 -->
<template>
  <div class="app-container schedule-plan-preview" v-loading="pageLoading">
    <!-- 页面头部 -->
    <div class="page-header">
      <el-page-header title="" content="排班计划预览" @back="goBack"></el-page-header>
      <div class="header-actions">
        <el-button v-if="showPublishButton" type="primary" @click="handlePublish">
          <i class="el-icon-upload2"></i>
          发布生成工单
        </el-button>
      </div>
    </div>

    <el-divider></el-divider>

    <!-- 基本信息 -->
    <div class="info-section">
      <div class="section-title">基本信息</div>
      <el-descriptions :column="4" border>
        <el-descriptions-item label="计划编号">{{ planDetail.planCode || '--' }}</el-descriptions-item>
        <el-descriptions-item label="计划名称">{{ planDetail.planName || '--' }}</el-descriptions-item>
        <el-descriptions-item label="值守中心">{{ planDetail.centerName || '--' }}</el-descriptions-item>
        <el-descriptions-item label="绩效方案">{{ planDetail.performanceTypeNameDesc || '--' }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{
          planDetail.createUserName || planDetail.creatorName || planDetail.createBy || '--'
        }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{
          formatDateTime(planDetail.modifyTime) || '--'
        }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(planDetail.status)" size="small">
            {{ getStatusText(planDetail.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{ planDetail.memo || '--' }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <!-- 概览信息 -->
    <div class="overview-section">
      <div class="section-title">概览信息</div>
      <div class="overview-cards">
        <div class="overview-card" v-for="(item, index) in overviewList" :key="index">
          <div class="card-number">{{ item.value }}</div>
          <div class="card-label">{{ item.label }}</div>
          <div class="card-desc">{{ item.desc }}</div>
        </div>
      </div>
    </div>

    <!-- 排班详情 -->
    <div class="schedule-detail-section">
      <div class="section-title">排班详情</div>
      <div class="detail-filter">
        <div class="filter-item">
          <span class="filter-label">值守中心：</span>
          <span class="filter-value">{{ planDetail.centerName || '--' }}</span>
        </div>
        <div class="filter-item">
          <span class="filter-label">日期范围：</span>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="yyyy/MM/dd"
            value-format="timestamp"
            :picker-options="pickerOptions"
            @change="handleDateRangeChange"
            size="small"
            style="width: 300px"
          ></el-date-picker>
        </div>
        <div class="filter-item">
          <span class="filter-label">排班方案：</span>
          <span class="filter-value">{{ planDetail.schemeNameDesc || '--' }}</span>
        </div>
      </div>
      <el-table :data="scheduleTableData" border style="width: 100%" v-loading="tableLoading">
        <el-table-column prop="date" label="日期" width="120" align="center" />
        <el-table-column
          v-for="(station, index) in stationList"
          :key="index"
          :prop="`station_${station.stationId}`"
          :label="station.stationName"
          min-width="200"
        >
          <template slot-scope="scope">
            <div v-if="scope.row[`station_${station.stationId}`]" class="shift-list">
              <div
                v-for="(shift, shiftIndex) in scope.row[`station_${station.stationId}`]"
                :key="shiftIndex"
                class="shift-item"
              >
                <span class="shift-name">{{ shift.shiftName }}</span>
                <span class="shift-time">{{ shift.timeRange }}</span>
              </div>
            </div>
            <span v-else class="text-placeholder">--</span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog
      custom-class="contentSettingDialog"
      title="发布排班计划"
      :visible.sync="publishDialogVisible"
      width="420px"
      @close="resetPublishDialog"
    >
      <el-form ref="previewPublishFormRef" :model="publishForm" :rules="publishFormRules" label-width="100px">
        <el-form-item label="计划名称：">
          <span>{{ planDetail.planName || '--' }}</span>
        </el-form-item>
        <el-form-item label="工单池类型：" prop="orderPoolType">
          <el-select style="width: 100%" v-model="publishForm.orderPoolType" placeholder="请选择工单池类型" clearable>
            <el-option v-for="item in orderPoolTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="publishDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitPreviewPublish">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { dutyPlanPreview, dutyPlanPublish } from '@/apis/settlementCenter'

export default {
  name: 'schedulePlanPreview',
  components: {},
  props: {},
  data() {
    // 计算默认日期范围：当前日期到往后一个月
    const today = new Date()
    const nextMonth = new Date(today)
    nextMonth.setMonth(today.getMonth() + 1)

    return {
      pageLoading: false,
      tableLoading: false,
      planId: '',
      planDetail: {},
      stat: {},
      days: [],
      dateRange: [today.getTime(), nextMonth.getTime()],
      pickerOptions: {
        shortcuts: [
          {
            text: '近一周',
            onClick(picker) {
              const start = new Date()
              const end = new Date()
              end.setTime(end.getTime() + 3600 * 1000 * 24 * 7)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '近一个月',
            onClick(picker) {
              const start = new Date()
              const end = new Date()
              end.setTime(end.getTime() + 3600 * 1000 * 24 * 30)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '近三个月',
            onClick(picker) {
              const start = new Date()
              const end = new Date()
              end.setTime(end.getTime() + 3600 * 1000 * 24 * 90)
              picker.$emit('pick', [start, end])
            }
          }
        ]
      },
      overviewList: [
        {
          label: '排班天数',
          value: 0,
          desc: '排班计划覆盖的日历天数'
        },
        {
          label: '总排班人数',
          value: 0,
          desc: '所有日期和班次的人员总数'
        },
        {
          label: '总排班工时(小时)',
          value: 0,
          desc: '所有排班人员的工作时间总和'
        },
        {
          label: '岗位数',
          value: 0,
          desc: '排班计划包含的岗位数量'
        },
        {
          label: '总绩效数',
          value: 0,
          desc: '所有排班人员的绩效总和'
        }
      ],
      stationList: [],
      scheduleTableData: [],
      publishDialogVisible: false,
      publishForm: {
        orderPoolType: ''
      },
      publishFormRules: {
        orderPoolType: [{ required: true, message: '请选择工单池类型', trigger: 'change' }]
      },
      orderPoolTypeOptions: [
        { label: '站内工单池', value: 'PROVIDER' },
        { label: '租户工单池', value: 'TENANT' },
        { label: '平台工单池', value: 'PLATFORM' }
      ]
    }
  },
  computed: {
    // 从日期范围获取开始时间
    beginTime() {
      return this.dateRange && this.dateRange[0] ? this.dateRange[0] : null
    },
    // 从日期范围获取结束时间
    endTime() {
      return this.dateRange && this.dateRange[1] ? this.dateRange[1] : null
    },
    // 判断是否显示发布按钮（已发布状态不显示）
    showPublishButton() {
      const status = this.planDetail.status
      if (status === null || status === undefined) return true
      const statusNum = typeof status === 'string' ? parseInt(status) : status
      return statusNum !== 1 // 1 表示已发布
    }
  },
  watch: {},
  created() {
    this.planId = this.$route.query.planId
    if (this.planId) {
      this.getPlanDetail()
    }
  },
  methods: {
    // 获取计划详情
    async getPlanDetail() {
      try {
        this.pageLoading = true
        const res = await dutyPlanPreview({
          planId: this.planId,
          beginTime: this.beginTime,
          endTime: this.endTime
        })
        // 接口返回数据结构: { days, detail, stat }
        this.planDetail = res.detail || {}
        this.stat = res.stat || {}
        this.days = res.days || []
        this.updateOverviewData()
        this.processScheduleData()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    // 日期范围变更处理
    handleDateRangeChange() {
      if (this.dateRange && this.dateRange.length === 2 && this.planId) {
        this.getPlanDetail()
      }
    },
    // 更新概览数据
    updateOverviewData() {
      // 根据接口返回的stat数据更新概览信息
      this.overviewList[0].value = this.stat.dutyDayNum || 0
      this.overviewList[1].value = this.stat.dutyPersonNum || 0
      this.overviewList[2].value = this.stat.dutyHourNum || 0
      this.overviewList[3].value = this.stat.stationNum || 0
      this.overviewList[4].value = this.stat.performanceValue || 0
    },
    // 处理排班表格数据
    processScheduleData() {
      // 从detail.stations获取工位列表
      if (this.planDetail.stations && Array.isArray(this.planDetail.stations)) {
        this.stationList = this.planDetail.stations
      }

      // 处理days数组，转换为表格格式
      if (this.days && Array.isArray(this.days) && this.days.length > 0) {
        // 按日期分组，每个日期对应一行
        const dateMap = new Map()

        this.days.forEach((dayItem) => {
          // 格式化日期为 yyyy/MM/dd 格式
          const dateStr = dayItem.dateStr || this.formatDate(dayItem.date)
          const formattedDate = dateStr.includes('/') ? dateStr : dateStr.replace(/-/g, '/')
          if (!dateMap.has(formattedDate)) {
            dateMap.set(formattedDate, {
              date: formattedDate,
              dateTimestamp: dayItem.date
            })
          }

          const dateData = dateMap.get(formattedDate)

          // 为每个工位添加班次信息
          this.stationList.forEach((station) => {
            const stationKey = `station_${station.stationId}`
            if (!dateData[stationKey]) {
              dateData[stationKey] = []
            }

            // 添加该日期的所有班次
            if (dayItem.batchItems && Array.isArray(dayItem.batchItems)) {
              dayItem.batchItems.forEach((batch) => {
                // 格式化时间显示
                let timeRange = `${batch.startTime}-${batch.endTime}`
                if (batch.crossDay === 1) {
                  timeRange = `${batch.startTime}-${batch.endTime}(次日)`
                }

                dateData[stationKey].push({
                  shiftName: batch.batchName || '',
                  timeRange: timeRange,
                  desc: batch.desc || ''
                })
              })
            }
          })
        })

        // 转换为数组并排序
        this.scheduleTableData = Array.from(dateMap.values()).sort((a, b) => {
          return new Date(a.dateTimestamp || a.date) - new Date(b.dateTimestamp || b.date)
        })
      } else {
        // 如果没有days数据，生成空表格结构
        this.scheduleTableData = []
      }
    },
    // 格式化日期时间
    formatDateTime(timestamp) {
      if (!timestamp) return '--'
      // 处理字符串类型的timestamp
      const ts = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp
      const date = new Date(ts)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`
    },
    // 格式化日期
    formatDate(timestamp) {
      if (!timestamp) return ''
      // 处理字符串类型的timestamp
      const ts = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp
      const date = new Date(ts)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}/${month}/${day}`
    },
    // 格式化日期范围
    formatDateRange(startDate, endDate) {
      if (!startDate || !endDate) return '--'
      // 处理字符串类型的timestamp
      const start = typeof startDate === 'string' ? parseInt(startDate) : startDate
      const end = typeof endDate === 'string' ? parseInt(endDate) : endDate
      return `${this.formatDate(start)} 至 ${this.formatDate(end)}`
    },
    // 获取状态类型
    getStatusType(status) {
      const statusMap = {
        0: 'warning', // 待发布
        1: 'success', // 已发布
        2: 'info' // 已停用
      }
      // 处理字符串类型的status
      const statusNum = typeof status === 'string' ? parseInt(status) : status
      return statusMap[statusNum] || 'info'
    },
    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        0: '待发布',
        1: '已发布',
        2: '已停用'
      }
      // 处理字符串类型的status
      const statusNum = typeof status === 'string' ? parseInt(status) : status
      return statusMap[statusNum] || '--'
    },
    // 返回列表
    goBack() {
      this.$router.go(-1)
    },
    // 发布生成工单
    handlePublish() {
      this.publishDialogVisible = true
    },
    resetPublishDialog() {
      this.publishForm.orderPoolType = ''
      this.$nextTick(() => {
        this.$refs.previewPublishFormRef && this.$refs.previewPublishFormRef.clearValidate()
      })
    },
    submitPreviewPublish() {
      this.$refs.previewPublishFormRef.validate(async (valid) => {
        if (!valid) return
        await this.$esConfirm({ content: `确定发布排班计划"${this.planDetail.planName}"并生成工单吗？` })
        try {
          await dutyPlanPublish({
            planId: this.planId,
            orderPoolType: this.publishForm.orderPoolType
          })
          this.$message.success('发布成功')
          this.publishDialogVisible = false
          this.goBack()
        } catch (error) {
          error.errMsg && this.$message.error(error.errMsg)
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.schedule-plan-preview {
  background-color: #fff;
  border-radius: 20px;
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .header-actions {
      display: flex;
      gap: 12px;
    }
  }

  .info-section,
  .overview-section,
  .schedule-detail-section {
    background: #fff;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 20px;

    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid #ebeef5;
    }
  }

  .info-section {
    ::v-deep .el-descriptions {
      .el-descriptions__body {
        .el-descriptions__table {
          .el-descriptions-item__label {
            background-color: #fafafa;
            color: #606266;
            font-weight: 400;
          }
          .el-descriptions-item__content {
            color: #303133;
          }
        }
      }
    }
  }

  .overview-section {
    .overview-cards {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;

      .overview-card {
        flex: 1;
        min-width: 200px;
        background: #409eff;
        border-radius: 8px;
        padding: 24px;
        color: #fff;
        text-align: center;
        box-shadow: 0 2px 12px rgba(64, 158, 255, 0.2);
        transition: all 0.3s;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 16px rgba(64, 158, 255, 0.3);
        }

        .card-number {
          font-size: 36px;
          font-weight: 600;
          margin-bottom: 12px;
          line-height: 1;
        }

        .card-label {
          font-size: 16px;
          font-weight: 500;
          margin-bottom: 8px;
        }

        .card-desc {
          font-size: 13px;
          opacity: 0.85;
          line-height: 1.6;
        }
      }
    }
  }

  .schedule-detail-section {
    .detail-filter {
      display: flex;
      gap: 24px;
      margin-bottom: 20px;
      padding: 16px;
      background: #f5f7fa;
      border-radius: 4px;

      .filter-item {
        display: flex;
        align-items: center;

        .filter-label {
          color: #606266;
          font-size: 14px;
          margin-right: 8px;
          white-space: nowrap;
        }

        .filter-value {
          color: #303133;
          font-size: 14px;
          font-weight: 500;
        }
      }
    }

    .shift-list {
      .shift-item {
        display: block;
        margin-bottom: 8px;
        padding: 4px 0;
        line-height: 1.8;

        &:last-child {
          margin-bottom: 0;
        }

        .shift-name {
          color: #409eff;
          font-size: 13px;
          margin-right: 8px;
          font-weight: 500;
        }

        .shift-time {
          color: #606266;
          font-size: 13px;
        }
      }
    }

    .text-placeholder {
      color: #909399;
    }
  }
}
</style>
