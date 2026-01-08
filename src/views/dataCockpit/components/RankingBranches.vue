<template>
  <div class="ranking_branches">
    <div class="ranking_branches_choose_title">
      <div class="title">{{ title }}</div>
      <el-select
        v-if="isShowSelect"
        style="width: 100px; margin-right: 10px"
        size="small"
        v-model="orderType"
        placeholder="请选择事项单"
        @change="selectChange()"
      >
        <el-option v-for="item in orderTypeList" :key="item.key" :label="item.label" :value="item.key"></el-option>
      </el-select>
      <div :class="{ more_dialog: true, isShowChart: !isShowChart }" @click="openDialog">查看更多</div>
    </div>
    <el-divider></el-divider>
    <ranking :options="options" v-show="isShowChart"></ranking>
    <no-data v-show="!isShowChart" />
  </div>
</template>

<script>
import Ranking from './Ranking.vue'
import { orderTypeList } from '@/utils/enum'
import NoData from './NoData.vue'
export default {
  name: '',
  components: { Ranking, NoData },
  props: {
    title: {
      type: String,
      default: '工单网点排行'
    },
    isShowSelect: {
      type: Boolean,
      default: true
    },
    options: {
      type: Array,
      default: () => []
    },
    unit: {
      type: String,
      default: '个'
    }
  },
  data() {
    return {
      orderTypeList,
      orderType: ''
    }
  },
  computed: {
    isShowChart() {
      return this.options && this.options.length > 0
    }
  },
  watch: {},
  created() {},
  methods: {
    selectChange() {
      this.$emit('change', this.orderType)
      console.log(this.orderType)
    },
    // 查看更多
    openDialog() {
      if (!this.isShowChart) return
      this.$emit('openDialog')
    }
  }
}
</script>

<style scoped lang="scss">
.ranking_branches {
  .isShowChart {
    // 禁止鼠标样式
    cursor: not-allowed !important;
    color: #999 !important;
  }
  width: 442px;
  min-width: 442px;
  background: #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  padding: 20px;
  .ranking_branches_choose_title {
    display: flex;
    align-items: center;
    position: relative;
    .more_dialog {
      position: absolute;
      right: 0;
      cursor: pointer;
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 14px;
      color: #207df5;
      line-height: 20px;
      text-align: left;
      font-style: normal;
    }
  }
  .title {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: #222222;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    position: relative;
    margin-right: 12px;
    &::after {
      position: absolute;
      top: 5px;
      left: -10px;
      content: '';
      width: 4px;
      height: 16px;
      background-color: #317dff;
    }
  }
  .el-divider--horizontal {
    margin: 9px 0;
  }
}
</style>
