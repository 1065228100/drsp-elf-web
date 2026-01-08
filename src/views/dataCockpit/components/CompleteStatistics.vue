<template>
  <div class="CompleteStatistics">
    <div class="CompleteStatistics-title">
      <div class="title">工单完成统计</div>
      <div class="describe">
        <li>完成单</li>
        <li>进行中</li>
        <li>异常单</li>
      </div>
    </div>
    <el-divider></el-divider>
    <!-- 统计 -->
    <template v-if="completeStatisticsList.length > 0">
      <progress-bars
        v-for="(item, index) in completeStatisticsList"
        :key="index"
        :title="item.name"
        :completed="item.finishOrderNum"
        :inProgress="item.notFinishOrderNum"
        :cancelled="item.closeOrderNum"
      />
    </template>
    <no-data v-else />
    <!-- 统计 -->
  </div>
</template>

<script>
import ProgressBars from './ProgressBars'
import NoData from './NoData.vue'
export default {
  name: 'CompleteStatistics',
  components: { ProgressBars, NoData },
  props: {
    completeStatisticsList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {}
  },
  computed: {},
  watch: {},
  created() {},
  methods: {}
}
</script>

<style scoped lang="scss">
.CompleteStatistics {
  min-width: 442px;
  width: 100%;
  // height: 622px;
  background: #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  padding: 20px;
  margin-left: 16px;
  box-sizing: border-box;
  padding-bottom: 0;
  // height: 622px;
  .CompleteStatistics-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .describe {
      display: flex;
      li {
        margin-left: 16px;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 12px;
        color: #7f8ea4;
        line-height: 17px;
        text-align: left;
        font-style: normal;
        list-style-type: none;
        position: relative;
        padding-left: 20px;
      }
      li::before {
        content: '•';
        position: absolute;
        left: 0;
        font-size: 20px;
        top: -1px;
      }
      li:first-child::before {
        //    圆点颜色
        color: #317dff;
      }
      //   第二个
      li:nth-child(2)::before {
        color: #ffc456;
      }
      //   第三个
      li:nth-child(3)::before {
        color: #ff754d;
      }
    }
  }
  .title {
    // width: 72px;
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
}
.el-divider--horizontal {
  margin: 9px 0;
  margin-bottom: 29px;
}
</style>
