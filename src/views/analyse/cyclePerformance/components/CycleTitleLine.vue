<template>
  <div class="CycleTitleLine">
    <div class="title">{{ title }}</div>
    <div class="choose_time">
      <el-select class="btn" v-model="currentSelectTime" size="mini" placeholder="请选择" @change="onSearch">
        <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-date-picker
        :class="{ date_picker: true }"
        class="btn"
        disabled
        size="mini"
        type="daterange"
        v-model="planTime"
        range-separator="-"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        style="width: 270px; height: 30px; min-width: 60px"
        value-format="yyyy-MM-dd"
      />
      <el-button
        class="search-btn btn"
        size="mini"
        :type="isDisabledPrev ? 'info' : 'primary'"
        @click="prev"
        :disabled="isDisabledPrev"
        icon="el-icon-arrow-left"
      />
      <el-button
        class="reset-btn btn"
        size="mini"
        @click="next"
        :type="isDisabledNext ? 'info' : 'primary'"
        :disabled="isDisabledNext"
        icon="el-icon-arrow-right"
      />
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import ApiOrder from '@/apis/order'

export default {
  name: 'CycleTitleLine',
  props: {
    title: {
      type: String,
      default: '服务站绩效管理'
    }
  },
  data() {
    return {
      planTime: [],
      options: [],
      currentSelectTime: '',
      startDate: '', // 开始日期
      endDate: '', // 结束日期
      isCalcData: false
    }
  },
  created() {
    this.options = this.getLastYearMonths()
    this.currentSelectTime = this.options[0].value
    this.getDetail()
  },
  computed: {
    /**
     * 是否禁用prev按钮
     * @returns {boolean}
     */
    isDisabledPrev() {
      const length = this.options.length
      if (this.currentSelectTime === this.options[length - 1].value) {
        return true
      }
    },
    /**
     * 是否禁用next按钮
     * @returns {boolean}
     */
    isDisabledNext() {
      if (this.currentSelectTime === this.options[0].value) {
        return true
      }
    }
  },
  methods: {
    /**
     * 获取配置信息
     * @param time
     * @returns {Promise<void>}
     */
    async getDetail(time) {
      const { startDate, endDate } = await ApiOrder.performanceCycleInfoAPI()
      let lastDay
      if (time) {
        lastDay = dayjs(time).endOf('month').date()
      } else {
        lastDay = dayjs().endOf('month').date()
      }

      this.isCalcData = !startDate || !endDate
      this.startDate = startDate || '01'
      this.endDate = endDate || lastDay
      this.handlePlanTime()
    },
    /**
     * 动态赋值时间
     */
    handlePlanTime() {
      let newStartDate
      let endStartDate
      // 如果 false 为上下月
      if (!this.isCalcData) {
        const lastMonth = dayjs(this.currentSelectTime).subtract(1, 'M')
        const nextMonth = dayjs(this.currentSelectTime).add(1, 'M')
        // 开始大于结束 取上月开始和本月结束
        if (this.startDate > this.endDate) {
          // 设置上月的日期,如果该月没有对应日期则取该月最后一天
          newStartDate = this.getValidDate(lastMonth, this.startDate)
          endStartDate = this.getValidDate(dayjs(this.currentSelectTime), this.endDate)
        } else {
          // 结束大于开始 取当月结束和下月开始
          newStartDate = this.getValidDate(dayjs(this.currentSelectTime), this.startDate)
          endStartDate = this.getValidDate(nextMonth, this.endDate)
        }
      } else {
        // 如果 true 计算日期默认选当月
        newStartDate = this.getValidDate(dayjs(this.currentSelectTime), this.startDate)
        endStartDate = this.getValidDate(dayjs(this.currentSelectTime), this.endDate)
      }
      this.planTime = [newStartDate, endStartDate]
      console.log('this.planTime', this.planTime)
      this.$emit('change', this.planTime)
    },
    /**
     * 获取有效日期，如果指定日期超出该月最大天数，则返回该月最后一天
     * @param {dayjs.Dayjs} dayjsObj - dayjs对象
     * @param {string|number} day - 日期
     * @returns {string} 格式化后的有效日期 YYYY-MM-DD
     */
    getValidDate(dayjsObj, day) {
      const year = dayjsObj.year()
      const month = dayjsObj.month() + 1 // dayjs的month从0开始
      const maxDay = dayjsObj.daysInMonth() // 获取该月的最大天数
      const targetDay = Math.min(parseInt(day), maxDay) // 取较小值，确保日期有效
      return `${year}-${String(month).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`
    },
    /**
     * 创建下拉列表
     */
    getLastYearMonths() {
      const months = []
      const currentDate = new Date()
      for (let i = 0; i < 12; i++) {
        // 创建一个新日期，避免修改 currentDate
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
        const year = date.getFullYear()
        const month = date.getMonth() + 1 // getMonth 返回的是 0-11，所以要加 1
        const label = `${year}年${month.toString().padStart(2, '0')}月`
        const value = date.getTime() // 获取时间戳
        months.push({ label, value })
      }

      return months
    },
    onSearch() {
      this.getDetail(this.currentSelectTime)
    },
    prev() {
      const currentIndex = this.options.findIndex((item) => item.value === this.currentSelectTime)
      this.currentSelectTime = this.options[currentIndex + 1].value
      this.onSearch()
    },
    next() {
      const currentIndex = this.options.findIndex((item) => item.value === this.currentSelectTime)
      this.currentSelectTime = this.options[currentIndex - 1].value
      this.onSearch()
    }
  }
}
</script>

<style scoped lang="scss">
.CycleTitleLine {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 18px;
  white-space: nowrap;
}
.ul-select {
  height: 28px;
  background: #f3f5f7;
  display: flex;
  align-items: center;
  margin: 0 10px;
  padding-right: 6px;
  user-select: none;
}

.li-select {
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
}

.li-active {
  background: #ffffff;
  color: #1664ff;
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
.btn {
  margin-right: 8px;
}
</style>
