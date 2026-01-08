<template>
  <div class="Average">
    <div class="title">{{ title }}</div>
    <div class="progress">
      <el-progress type="circle" :stroke-width="10" stroke-linecap="butt" :percentage="percentage"> </el-progress>
      <div class="describe">
        <h4>{{ optionsList.avgExponent }}分</h4>
        <p>全部平均分</p>
      </div>
    </div>
    <!-- 服务商 -->
    <div class="provider">
      <template v-if="optionsList.providerEvaluationStats.length > 0">
        <div class="provider-item" v-for="(item, index) in optionsList.providerEvaluationStats" :key="index">
          <div class="provider-item-title">{{ item.providerName }}</div>
          <div class="provider-item-value">{{ item.avgExponent === 0 ? '暂无数据' : item.avgExponent + '分' }}</div>
        </div>
      </template>
      <no-data v-show="optionsList.providerEvaluationStats.length === 0" />
    </div>
  </div>
</template>

<script>
import NoData from './NoData.vue'
export default {
  name: 'Average',
  components: { NoData },
  props: {
    title: {
      type: String,
      default: ''
    },
    optionsList: {
      type: Object,
      default: () => ({
        providerEvaluationStats: []
      })
    }
  },
  data() {
    return {}
  },
  computed: {
    percentage() {
      // this.optionsList 计算平均值 乘100
      return this.optionsList.avgExponent * 20
    }
  },
  watch: {},
  created() {},
  methods: {
    formatPercentage(percentage) {
      return `百分之`
    }
  }
}
</script>

<style scoped lang="scss">
.Average {
  // min-width: 289px;
  width: 30%;
  height: 434px;
  background: #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  padding: 20px;
  .title {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: #222222;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    position: relative;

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
  .progress {
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 20px;
    position: relative;
    .describe {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      // 文本不换行
      white-space: nowrap;
      h4 {
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        font-size: 40px;
        color: #222222;
        line-height: 56px;
        text-align: center;
        font-style: normal;
      }
      p {
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 18px;
        color: #494f57;
        line-height: 25px;
        text-align: center;
        font-style: normal;
      }
    }
  }
  .provider {
    width: 100%;
    height: 148px;
    background: #ffffff;
    border-radius: 4px;
    padding: 8px 12px;
    .provider-item {
      display: flex;
      align-items: center;
      justify-content: space-between;

      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 14px;
      color: #222222;
      line-height: 20px;
      text-align: left;
      font-style: normal;
      margin-bottom: 8px;
      .provider-item-title {
        width: 80%;
        // 溢出省略号
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .provider-item-value {
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 14px;
        color: #999999;
        line-height: 20px;
        text-align: left;
        font-style: normal;
        // 不换行
        white-space: nowrap;
      }
    }
  }
}
.Average .progress /deep/.el-progress-circle {
  width: 184px !important;
  height: 184px !important;
}

/deep/.el-progress__text {
  display: none !important;
}
</style>
