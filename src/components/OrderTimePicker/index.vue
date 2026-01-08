<template>
  <!-- 时间选择 -->
  <div class="TimePicker" :style="{ marginTop: marginTop }">
    <div class="left">
      <el-form class="filter-line-form" size="small">
        <FormSelect
          @change="$emit('success', listQuery)"
          v-if="!isReadyConfirm"
          placeholder="请选择工单状态"
          v-model="listQuery.queryTimeType"
          :clearable="false"
          :options="options"
        />
        <div v-else style="height: 40px; width: 1px"></div>
      </el-form>
      <el-radio-group v-model="chooseType" size="small" @input="chooseDate(chooseType)">
        <el-radio-button :label="2">本月</el-radio-button>
        <el-radio-button :label="3">本季度</el-radio-button>
        <el-radio-button :label="4">本年</el-radio-button>
      </el-radio-group>
      <el-date-picker
        :class="{ date_picker: true, active_choosed: chooseType === 5 }"
        @change="chooseDate(5)"
        size="mini"
        type="daterange"
        v-model="listQuery.timeRange"
        range-separator="~"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        style="width: 270px; height: 30px; min-width: 60px"
        value-format="yyyy-MM-dd"
      />
    </div>
  </div>
  <!-- 时间选择 -->
</template>

<script>
import { FormSelect } from '@/components/form'

export default {
  name: 'OrderTimePicker',
  components: {
    FormSelect
  },
  props: {
    // 时间选择列表
    options: {
      type: Array,
      default: () => []
    },
    isReadyConfirm: {
      type: Boolean,
      default: false
    },
    marginTop: {
      type: String,
      default: '10px'
    }
    // listQuery: {
    //   type: Object,
    //   default: () => {}
    // }
  },

  data() {
    return {
      chooseType: 2,
      listQuery: {
        timeRange: [],
        queryTimeType: 6 //默认是按完工时间
      }
    }
  },
  computed: {},
  watch: {},
  created() {
    this.chooseDate(2)
  },

  methods: {
    chooseDate(type) {
      this.chooseType = type
      switch (type) {
        case 1:
          this.listQuery.timeRange = this.getWeekTime()
          break
        case 2:
          this.listQuery.timeRange = this.getMonthTime()
          break
        case 3:
          this.listQuery.timeRange = this.getQuarterTime()
          break
        case 4:
          this.listQuery.timeRange = this.getCurrentYearTimeRange()
          break
        default:
          break
      }
      // 开始时间 结束时间
      const timeRange = this.listQuery.timeRange || []
      this.listQuery.beginTime = timeRange[0] || ''
      this.listQuery.endTime = timeRange[1] || ''
      //   this.queryList()
      this.$emit('success', this.listQuery)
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
    }
  }
}
</script>

<style scoped lang="scss">
.TimePicker {
  .left,
  .right {
    display: flex;
  }
  .date_picker {
    margin: 0 24px;
  }
  white-space: nowrap;
  //   height: 77px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .choose_date {
    // width: 60px;

    min-width: 60px;
    height: 30px;
    background: #ffffff;
    border-radius: 4px;
    border: 1px solid #dfe3ea;
    font-weight: 400;
    font-size: 14px;
    color: #222222;
    line-height: 30px;
    text-align: center;
    cursor: pointer;
    padding: 0 16px;
    box-sizing: border-box;
  }
  .active_choosed {
    color: #207df5;
    border: 1px solid #207df5;
  }
  .Including_jurisdiction {
    // 文字不换行
    white-space: nowrap;

    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #000000;
    line-height: 20px;
    text-align: left;
    font-style: normal;
    position: relative;
    // top: 2px;
  }
}
</style>
