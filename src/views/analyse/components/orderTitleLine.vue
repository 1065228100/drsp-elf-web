<template>
  <div style="width: 100%">
    <div class="order-title-line" :style="{ 'border-bottom': hasBorder ? '1px solid #DFE1E5' : 'none' }">
      <p class="title" v-if="title">{{ title }}</p>
      <el-form size="small" ref="queryRef" :inline="true">
        <div class="div-title fc">
          <ul class="ul-select">
            <li
              class="li-select"
              v-for="item in cycleList"
              :key="item.key"
              :class="{ 'li-active': cycleActive == item.key }"
              @click="changeCycle(item.key)"
            >
              {{ item.title }}
            </li>
          </ul>
          <div class="picker">
            <el-date-picker
              v-model="value"
              value-format="yyyy-MM-dd"
              type="daterange"
              align="right"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :picker-options="pickerOptions"
              @change="changePickerDate"
              :clearable="false"
            >
            </el-date-picker>
            <i class="el-icon-date"></i>
          </div>
          <FormSelect
            :clearable="false"
            v-if="!['performancesta'].includes(from)"
            style="margin-bottom: 0"
            placeholder="请选择工单量维度"
            v-model="queryTimeType"
            :options="queryTimeTypeList"
            @change="queryTimeTypeChange"
          >
          </FormSelect>
          <el-button class="search-btn" type="primary" @click="onSearch()" icon="el-icon-search">查询</el-button>
          <el-button class="reset-btn" @click="onReset()" icon="el-icon-refresh-right">重置</el-button>
        </div>
      </el-form>
    </div>
    <div class="action-list">
      <slot></slot>
      <el-button v-if="hasGoBack" class="reset-btn" @click="goRoute()">返回</el-button>
    </div>
  </div>
</template>

<script>
import getDateFn from '../date'
const weekList = [getDateFn.getMonday('s'), getDateFn.getMonday('e')]
const monthList = [getDateFn.getFixedMonth('last'), getDateFn.getFixedMonth('now')]
const yearList = [getDateFn.getYear('s'), getDateFn.getYear('e')]
import { FormSelect } from '@/components/form'

export default {
  name: 'orderTitleLine',
  components: { FormSelect },
  props: {
    title: {
      type: String,
      default: ''
    },
    backPath: {
      type: String,
      default: ''
    },
    goLastRoute: {
      type: Boolean,
      default: true
    },
    hasGoBack: {
      type: Boolean,
      default: true
    },
    hasBorder: {
      type: Boolean,
      default: true
    },
    timeObj: {
      type: Array,
      default: () => []
    },
    from: String
  },
  data() {
    return {
      cycleList: [
        { title: '本周', key: 'week' },
        { title: '本月', key: 'month' },
        { title: '本年', key: 'year' }
      ],
      queryTimeTypeList: [
        { key: 6, label: '创建工单' },
        { key: 7, label: '接单工单' },
        { key: 8, label: '完工工单' },
        { key: 10, label: '审核工单' }
      ],
      cycleActive: 'month',
      pickerOptions: {
        value: []
      },
      value: monthList,
      isClick: false,
      queryTimeType: 6
    }
  },
  created() {
    this.getTimeObj()
  },
  methods: {
    goRoute() {
      if (this.goLastRoute) {
        this.$router.go(-1)
      } else {
        this.$router.replace({ path: this.backPath })
      }
    },
    getTimeObj() {
      let timeObj
      if (this.from == 'workorder') {
        timeObj = sessionStorage.getItem('workorderTimeObj')
      } else if (this.from == 'allPersonBusy') {
        timeObj = sessionStorage.getItem('allPersonBusyTimeObj')
      } else if (this.from == 'areaBusy') {
        timeObj = sessionStorage.getItem('areaBusyTimeObj')
      } else if (this.from == 'areaPersonBusy') {
        timeObj = sessionStorage.getItem('areaPersonBusyTimeObj')
      } else if (this.from == 'qutletsOrder') {
        timeObj = sessionStorage.getItem('qutletsOrderTimeObj')
      } else if (this.from == 'areaPersonBusy') {
        timeObj = sessionStorage.getItem('areaPersonBusyTimeObj')
      }
      const _timeObj = timeObj ? JSON.parse(timeObj) : null
      this.value = timeObj ? [_timeObj[0], _timeObj[1]] : monthList
      this.queryTimeType = timeObj ? _timeObj[2] : 6
      if (this.value[0] == weekList[0] && this.value[1] == weekList[1]) {
        this.cycleActive = 'week'
      } else if (this.value[0] == monthList[0] && this.value[1] == monthList[1]) {
        this.cycleActive = 'month'
      } else if (this.value[0] == yearList[0] && this.value[1] == yearList[1]) {
        this.cycleActive = 'year'
      } else {
        this.cycleActive = ''
      }
      this.$emit('queryTimeTypeChange', this.queryTimeType)
      this.$emit('changePickerDate', this.value)
      this.$emit('onSearch')
    },
    onSearch() {
      if (this.isClick) return
      this.isClick = true
      setTimeout(() => {
        this.isClick = false
      }, 1000)
      this.$emit('onSearch')
    },
    onReset() {
      if (this.isClick) return
      this.isClick = true
      setTimeout(() => {
        this.isClick = false
      }, 1000)
      this.cycleActive = 'month'
      this.value = monthList
      this.queryTimeType = 6
      this.$emit('queryTimeTypeChange', this.queryTimeType)
      this.$emit('changePickerDate', monthList)
      this.$emit('onSearch')
    },
    queryTimeTypeChange() {
      this.$emit('queryTimeTypeChange', this.queryTimeType)
    },
    changePickerDate(e) {
      this.cycleActive = ''
      this.$emit('changePickerDate', e)
    },
    changeCycle(key) {
      if (this.isClick) return
      this.isClick = true
      setTimeout(() => {
        this.isClick = false
      }, 1000)
      this.cycleActive = key
      const cycleList = key === 'week' ? weekList : key === 'month' ? monthList : yearList
      this.value = cycleList
      this.$emit('changePickerDate', cycleList)
      this.$emit('onSearch')
    },
    onExport() {
      this.$emit('onExport')
    }
  }
}
</script>
<style lang="scss" scoped>
.order-title-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20px;

  .title {
    font-size: 16px;
    font-family: PingFangSC-Medium;
    color: #333333;
  }

  .ul-select {
    width: 156px;
    height: 28px;
    background: #f3f5f7;
    display: flex;
    align-items: center;
    margin-right: 16px;
    padding-right: 6px;
    user-select: none;
  }

  .li-select {
    width: 48px;
    height: 22px;
    line-height: 22px;
    border-radius: 2px;
    text-align: center;
    font-size: 12px;
    margin-left: 6px;
    cursor: pointer;
  }

  .li-active {
    background: #ffffff;
    color: #1664ff;
  }
}

/deep/.el-range-editor--small.el-input__inner,
/deep/.el-date-editor .el-range-input {
  background-color: #f2f3f8;

  ::-webkit-input-placeholder {
    color: #86909c;
  }

  ::-ms-input-placeholder {
    color: #86909c;
  }
}

.contentSetting .el-input__inner {
  background-color: #f2f3f8;
  border: none;
  color: #666666;
  height: 32px;
  line-height: 32px;
  width: 256px;
  display: flex;
  align-items: center;
  margin-right: 16px;
}

/deep/.el-button {
  width: 84px;
  height: 32px;
  line-height: 32px;
  border-radius: 2px;
  padding: 0;
}

.action-list {
  padding: 16px 0;

  /deep/.el-button {
    width: 60px;
  }
}

.fc {
  display: flex;
  align-items: center;
}

.reset-btn {
  width: 84px;
  height: 32px;
  line-height: 32px;
  align-items: center;
  background: #f3f5f7;
  border-radius: 2px;
  border: none;
  color: #1d2129;

  &:hover,
  &:active,
  &:focus {
    color: #1d2129 !important;
    background: #f3f5f7 !important;
  }
}

/deep/.el-date-editor .el-range-separator {
  line-height: 23px;
  color: #292929;
}

.picker {
  position: relative;

  .el-icon-date {
    position: absolute;
    top: 9px;
    right: 26px;
    color: #4e5969;
  }
}
</style>
