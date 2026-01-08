<template>
  <div class="statisticsQuery">
    <div class="TimePicker">
      <div class="left">
        <div v-if="showWeek" :class="{ choose_date: true, active_choosed: chooseType === 1 }" @click="chooseDate(1)">
          本周
        </div>
        <div :class="{ choose_date: true, active_choosed: chooseType === 2 }" @click="chooseDate(2)">本月</div>
        <div :class="{ choose_date: true, active_choosed: chooseType === 3 }" @click="chooseDate(3)">本季度</div>
        <div :class="{ choose_date: true, active_choosed: chooseType === 4 }" @click="chooseDate(4)">本年</div>

        <el-popover
          v-if="showPopover"
          class="popover-img"
          placement="top-start"
          trigger="hover"
          content="说明：自由选择时间段按工单创建时间查询！"
        >
          <template #reference>
            <el-date-picker
              :class="{ date_picker: true, active_choosed: chooseType === 5 }"
              @change="chooseDate(5)"
              size="mini"
              type="daterange"
              v-model="planTime"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 270px; height: 30px; min-width: 60px"
              value-format="yyyy-MM-dd"
            />
          </template>
        </el-popover>
        <el-date-picker
          v-else
          :class="{ date_picker: true, active_choosed: chooseType === 5 }"
          @change="chooseDate(5)"
          size="mini"
          type="daterange"
          v-model="planTime"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 270px; height: 30px; min-width: 60px"
          value-format="yyyy-MM-dd"
        />
        <slot></slot>
      </div>
      <div class="right">
        <template v-if="isSHowSwitch">
          <div class="Including_jurisdiction">
            <el-switch v-model="includeChildAll" />
            <span style="margin: 0 8px">包含辖内</span>
            <el-button class="btn" size="mini" type="primary" @click="searchFn">查询</el-button>
            <el-button class="btn" size="mini" @click="resetFn">重置</el-button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TimePicker',
  components: {},
  props: {
    isSHowSwitch: {
      type: Boolean,
      default: false
    },
    showWeek: {
      type: Boolean,
      default: true
    },
    showPopover: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      planTime: [],
      includeChildAll: true,
      chooseType: 3 // 1 本周 2 本月 3 本季度 4 本年
    }
  },
  computed: {},
  watch: {
    includeChildAll() {
      this.chooseDate(this.chooseType)
    }
  },
  created() {},
  mounted() {
    this.chooseDate(2)
  },

  methods: {
    chooseDate(type) {
      this.chooseType = type
      switch (type) {
        case 1:
          this.planTime = this.getWeekTime()
          break
        case 2:
          this.planTime = this.getMonthTime()
          break
        case 3:
          this.planTime = this.getQuarterTime()
          break
        case 4:
          this.planTime = this.getCurrentYearTimeRange()
          break
        default:
          break
      }
      this.searchFn()
    },
    // 获取本周时间
    getWeekTime() {
      // 创建一个日期对象，用于当前时间
      const today = new Date()

      // 获取今天是一周中的第几天，其中0表示周日，1表示周一，以此类推
      const dayOfWeek = today.getDay()

      // 计算距离本周一的天数，如果今天是周一，则为0
      const diffToMonday = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)

      // 设置本周一的日期
      const monday = new Date(today.setDate(diffToMonday))

      // 将日期格式化为 YYYY-MM-DD
      const format = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      const formattedMonday = format(monday)
      const formattedToday = format(new Date()) // 当前日期

      return [formattedMonday, formattedToday]
    },
    // 获取本月时间
    getMonthTime() {
      const today = new Date()

      // 获取本月第一天
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

      // 将日期格式化为 YYYY-MM-DD
      const formatDate = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      // 格式化本月第一天和当前日期
      const formattedFirstDayOfMonth = formatDate(firstDayOfMonth)
      const formattedToday = formatDate(today)

      return [formattedFirstDayOfMonth, formattedToday]
    },
    // 获取本季度时间
    getQuarterTime() {
      const now = new Date()
      const currentMonth = now.getMonth()
      // 确定季度开始的月份（0, 3, 6, 或 9）
      const quarterStartMonth = Math.floor(currentMonth / 3) * 3
      // 创建季度开始日期
      const quarterStartDate = new Date(now.getFullYear(), quarterStartMonth, 1)

      // 格式化日期
      const format = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      const formattedQuarterStartDate = format(quarterStartDate)
      const formattedCurrentDate = format(now)
      return [formattedQuarterStartDate, formattedCurrentDate]
    },
    // 当年时间
    getCurrentYearTimeRange() {
      const now = new Date()
      const year = now.getFullYear()

      // 当年的第一天
      const yearStart = new Date(year, 0, 1)

      // 格式化日期
      const format = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      const formattedYearStart = format(yearStart)
      const formattedNow = format(now)
      return [formattedYearStart, formattedNow]
    },
    // 搜索
    searchFn() {
      if (!this.planTime) return
      const xAxisDataList = this.formatXAxis(this.planTime)
      const chooseParams = {
        planTime: this.planTime,
        includeChildAll: this.includeChildAll,
        chooseType: this.chooseType,
        xAxisDataList,
        queryTimeType: 6 //创建时间
      }
      this.$emit('search', chooseParams)
    },
    // 重置
    resetFn() {
      this.includeChildAll = true
      this.$emit('reset')
      this.chooseDate(2)
    },
    // 获取纵坐标值
    formatXAxis(planTime) {
      const startDate = new Date(planTime[0])
      const endDate = new Date(planTime[1])
      const diffTime = Math.abs(endDate - startDate)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

      if (diffDays > 180) {
        // 时间范围超过180天，设置为月份
        const months = []
        let currentMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1)

        while (currentMonth <= endDate) {
          const month = currentMonth.toLocaleString('default', { month: 'short' })
          months.push(month)
          currentMonth.setMonth(currentMonth.getMonth() + 1)
        }

        return months
      } else {
        // 时间范围在180天以内，设置为日期
        const dates = []
        let currentDate = new Date(startDate)

        while (currentDate <= endDate) {
          const date = currentDate.toISOString().split('T')[0]
          dates.push(date)
          currentDate.setDate(currentDate.getDate() + 1)
        }

        return dates
      }
    }
  }
}
</script>

<style scoped lang="scss">
.statisticsQuery {
  background-color: #fff;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 16px;

  .TimePicker {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    min-height: 48px;

    .left {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;

      .choose_date {
        padding: 0 16px;
        height: 32px;
        background: #ffffff;
        border-radius: 4px;
        border: 1px solid #dcdfe6;
        font-size: 14px;
        color: #606266;
        line-height: 32px;
        text-align: center;
        cursor: pointer;
        transition: all 0.3s;
        white-space: nowrap;

        &:hover {
          color: #207df5;
          border-color: #207df5;
        }
      }

      .active_choosed {
        color: #207df5;
        border-color: #207df5;
        background-color: rgba(32, 125, 245, 0.1);
      }

      .date_picker {
        margin: 0 8px;

        :deep(.el-input__inner) {
          height: 32px;
          line-height: 32px;
        }
      }
    }

    .right {
      display: flex;
      align-items: center;
      margin-left: auto;

      .Including_jurisdiction {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        color: #606266;
        justify-content: flex-end;

        .btn {
          margin-left: 8px;
          height: 32px;
          padding: 0 16px;
          font-weight: normal;
        }
      }
    }
  }

  .fbc {
    margin-top: 16px;
  }
}

@media screen and (max-width: 768px) {
  .statisticsQuery {
    .TimePicker {
      flex-direction: column;
      align-items: flex-start;

      .left,
      .right {
        width: 100%;
      }

      .Including_jurisdiction {
        justify-content: flex-end;
      }
    }
  }
}
</style>
