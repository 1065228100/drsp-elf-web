<template>
  <div class="PerformanceTitleLine">
    <div class="performance-title">{{ title }}</div>
    <div class="choose_time">
      <el-button
        :disabled="activeObj.prevDisabled"
        class="search-btn"
        size="mini"
        type="primary"
        @click="prev()"
        icon="el-icon-arrow-left"
      >
      </el-button>
      <el-button
        :disabled="activeObj.nextDisabled"
        class="reset-btn"
        size="mini"
        :type="activeObj.nextDisabled ? 'info' : 'primary'"
        @click="next()"
        icon="el-icon-arrow-right"
      ></el-button>

      <!-- 时间选择 -->
      <ul class="ul-select">
        <li
          class="li-select"
          v-for="item in buttons"
          :key="item.key"
          :class="{ 'li-active': item.active }"
          @click="changeCycle(item)"
        >
          {{ item.title }}
        </li>
      </ul>
      <el-date-picker
        v-if="activeObj.type == 'custom'"
        :class="{ date_picker: true, active_choosed: !activeObj.pickerDisabled }"
        @change="datePickerChange"
        size="mini"
        type="daterange"
        :clearable="false"
        v-model="customObj.dateRange"
        range-separator="-"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        style="width: 270px; height: 30px; min-width: 60px"
        value-format="yyyy-MM-dd"
        :picker-options="{ disabledDate: getDisabledDate }"
      />
      <div class="show-date-item-bg" v-else>
        <div class="show-date-item">{{ activeObj.beginDate }}</div>
        <span class="show-date-item-line">-</span>
        <div class="show-date-item">{{ activeObj.endDate }}</div>
      </div>

      <!-- 时间选择 -->

      <!-- 查询 -->
      <!-- <el-button class="search-btn" size="mini" type="primary" @click="onSearch()" icon="el-icon-search"
        >查询1</el-button
      >
      <el-button class="reset-btn" size="mini" @click="onReset()" icon="el-icon-refresh-right">重置</el-button> -->
    </div>
  </div>
</template>

<script>
import {
  getButtons,
  getMonthRange,
  getWeekTime,
  getQuarterRange,
  getYearRange
} from './PerformanceTitleLine/PerformanceTitleLine'
import { deepCopy } from '@/utils/index.js'
import ApiOrder from '@/apis/order'
import dayjs from 'dayjs'
export default {
  name: 'PerformanceTitleLine',
  components: {},
  props: {
    title: {
      type: String,
      default: '服务站绩效概览'
    }
  },
  data() {
    return {
      buttons: getButtons(),
      copyButtons: [],
      activeObj: {},
      customObj: {},
      formInline: { startDate: null, endDate: null },
      queryCycle: 'MONTH'
    }
  },
  computed: {
    beginTime() {
      return this.$route.query.beginTime
    },
    endTime() {
      return this.$route.query.endTime
    }
  },
  watch: {},
  created() {
    this.buttons.forEach((element) => {
      if (element.type == 'custom') {
        this.customObj = element
      }
    })
    this.activeObj = this.buttons[1]
    this.copyButtons = deepCopy(this.buttons)
    this.performanceCycleInfoAPI()
  },
  activated() {
    // 重新加载数据
    this.activeObj = {}
    this.buttons = getButtons()
    this.buttons.forEach((element) => {
      if (element.type == 'custom') {
        this.customObj = element
      }
    })
    this.queryCycle = 'MONTH'
    this.activeObj = this.buttons[1]
    this.copyButtons = deepCopy(this.buttons)
    this.performanceCycleInfoAPI()
  },

  methods: {
    async performanceCycleInfoAPI() {
      try {
        const { startDate, endDate } = await ApiOrder.performanceCycleInfoAPI()
        this.formInline = { startDate, endDate }
        let currentDate = new Date()
        if (endDate) {
          const endDay = currentDate.getDate()
          if (endDay > endDate) {
            currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
          }
        }
        let monthObj = getMonthRange(currentDate, this.formInline)
        this.activeObj.beginDate = monthObj.beginDate
        this.activeObj.endDate = monthObj.endDate
        this.customObj.beginDate = monthObj.beginDate
        this.customObj.endDate = monthObj.endDate
        this.customObj.dateRange = [this.activeObj.beginDate, this.activeObj.endDate]
        this.copyButtons = deepCopy(this.buttons)
        // 周期设定开始结束时间参数携带
        if (this.beginTime) {
          this.queryCycle = 'MONTH'
          this.$set(this.activeObj, 'beginDate', this.beginTime)
          this.$set(this.activeObj, 'endDate', this.endTime)
          this.$set(this.activeObj, 'title', '月')
          this.checkNextDisabled(this.endTime)
        }
        this.onSearch()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    getDisabledDate(time) {
      let endDate = new Date()
      this.copyButtons.forEach((element) => {
        if (element.type == 'custom') {
          if (element.dateRange.length > 1) {
            let item = element.dateRange[1]
            endDate = new Date(item)
          }
        }
      })
      return time.getTime() > endDate
    },
    onSearch() {
      let beginTime = this.activeObj.beginDate
      let endTime = this.activeObj.endDate
      if (this.activeObj.type == 'custom') {
        beginTime = this.activeObj.dateRange[0]
        endTime = this.activeObj.dateRange[1]
      }
      let obj = { beginTime, endTime, queryCycle: this.queryCycle } // 开始时间，结束时间，查询周期
      this.$emit('parameChange', obj)
    },
    onReset() {
      this.activeObj.active = false
      this.buttons = deepCopy(this.copyButtons)
      this.buttons.forEach((element) => {
        if (element.active) {
          this.activeObj = element
        }
        if (element.type == 'custom') {
          this.customObj = element
        }
      })
      // this.onSearch() 重置函数
      let beginTime = this.activeObj.beginDate + ' 00:00:00'
      let endTime = this.activeObj.endDate + ' 23:59:59'
      if (this.activeObj.type == 'custom') {
        beginTime = this.activeObj.dateRange[0] + ' 00:00:00'
        endTime = this.activeObj.dateRange[1] + ' 23:59:59'
      }
      let obj = { beginTime, endTime, queryCycle: this.queryCycle } // 开始时间，结束时间，查询周期
      this.$emit('onReset', obj)
    },
    changeCycle(obj) {
      // 查询周期
      this.queryCycle = obj.type.toUpperCase()
      this.activeObj.active = false
      obj.active = true
      this.activeObj = obj
      this.onSearch()
    },
    datePickerChange() {
      this.activeObj.beginDate = this.customObj.dateRange[0]
      this.activeObj.endDate = this.customObj.dateRange[1]
      this.onSearch()
    },

    prev() {
      this.updateDateRange(-1)
    },
    next() {
      this.updateDateRange(1)
    },
    updateDateRange(offset) {
      let obj = {}
      let title = ''
      switch (this.activeObj.type) {
        case 'week':
          obj = getWeekTime(offset === -1 ? this.activeObj.beginDate : this.activeObj.endDate, offset)
          title = '周'
          break
        case 'month':
          if (offset == 1) {
            let date = new Date(this.activeObj.endDate)
            let endDate = new Date(date.getFullYear(), date.getMonth() + 1, 1)
            obj = getMonthRange(endDate, this.formInline)
          } else {
            if (!this.formInline.startDate) {
              let date = new Date(this.activeObj.beginDate)
              let beginDate = new Date(date.getFullYear(), date.getMonth() - 1, 1)
              obj = getMonthRange(beginDate, this.formInline)
            } else {
              obj = getMonthRange(this.activeObj.beginDate, this.formInline)
            }
          }
          title = '月'
          break
        case 'quarter':
          obj = getQuarterRange(offset === -1 ? this.activeObj.beginDate : this.activeObj.endDate, offset)
          title = '季度'
          break
        case 'year':
          obj = getYearRange(offset === -1 ? this.activeObj.beginDate : this.activeObj.endDate, offset)
          title = '年'
          break
        default:
          return
      }
      this.activeObj.beginDate = obj.beginDate
      this.activeObj.endDate = obj.endDate
      this.activeObj.nextDisabled = false
      this.activeObj.title = title
      // 检查是否需要禁用 'next' 按钮
      if (offset === 1) {
        this.checkNextDisabled(obj.endDate)
      }
      this.onSearch()
    },
    checkNextDisabled(endDate) {
      const targetDate = new Date(endDate)
      const currentDate = new Date()
      const currentStr = dayjs(currentDate).format('YYYY-MM-DD')
      const formattingDate = new Date(currentStr)
      this.activeObj.nextDisabled = targetDate >= formattingDate
      if (this.activeObj.type == 'week' && this.activeObj.nextDisabled) {
        this.activeObj.title = '本周'
        return
      }
      if (this.activeObj.type == 'month' && this.activeObj.nextDisabled) {
        this.activeObj.title = '本月'
        return
      }
      if (this.activeObj.type == 'quarter' && this.activeObj.nextDisabled) {
        this.activeObj.title = '本季度'
        return
      }
      if (this.activeObj.type == 'year' && this.activeObj.nextDisabled) {
        this.activeObj.title = '本年'
        return
      }
    }
  }
}
</script>

<style scoped lang="scss">
.PerformanceTitleLine {
  display: flex;
  align-items: center;
  justify-content: space-between;
  //   padding-bottom: 20px;
  font-size: 18px;
  white-space: nowrap;
  .performance-title {
    flex-grow: 1;
    text-align: left;
    font-size: 17px;
    font-weight: bold;
    // 溢出省略号
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .show-date-item-bg {
    display: flex;
    flex-direction: row;
    flex-shrink: 0;
    width: 270px;
    height: 30px;
    border-radius: 4px;
    border: 1px solid #dcdfe6;
    padding-left: 17px;
    padding-right: 17px;
    box-sizing: border-box;
    margin-right: 10px;
    align-items: center;

    .show-date-item {
      display: flex;
      text-align: left;
      flex-grow: 1;
      font-size: 14px;
      color: #c0c4cc;
      font-weight: 400;
      font-family: PingFangSC, PingFang SC;
      flex-basis: 0;
    }
    .show-date-item-line {
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #cccccc;
      flex-shrink: 0;
      margin-right: 15px;
      margin-bottom: 1px;
      line-height: 20px;
    }
  }
  .show-date-item-bg:hover {
    cursor: not-allowed; /* 显示禁止的光标 */
  }
}
.ul-select {
  //   width: 156px;
  height: 30px;
  background: #f2f6fc;
  display: flex;
  align-items: center;
  margin: 0 10px;
  padding-right: 6px;
  user-select: none;
  border-radius: 4px;
  flex-shrink: 0;
}

.li-select {
  //   width: 48px;
  min-width: 36px;
  height: 22px;
  line-height: 22px;
  border-radius: 2px;
  text-align: center;
  font-size: 14px;
  margin-left: 10px;
  cursor: pointer;
  padding: 0 5px;
  //   文字不换行
  white-space: nowrap;
  font-size: 13px;
  font-weight: 400;
  color: #606266;
}

.li-active {
  background: #ffffff;
  color: #1664ff;
  border-radius: 3px;
  font-weight: 500;
}
.choose_time {
  margin: 0 10px;
  display: flex;
  align-items: center;
}
.date_picker {
  margin-right: 10px;
}
.active_choosed {
  color: #207df5;
}
</style>
