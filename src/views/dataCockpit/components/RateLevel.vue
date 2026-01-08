<template>
  <div class="RateLevel">
    <div class="title">验收指数</div>
    <el-divider></el-divider>
    <template v-if="rateList.length > 0">
      <div class="rate_star" v-for="(item, index) in rateList" :key="index">
        <div class="rate—title">平均{{ item.name }}</div>
        <el-rate v-model="item.avgExponent" disabled show-score text-color="#ff9900" score-template="{value}">
        </el-rate>
      </div>
    </template>
    <no-data v-else />
    <!-- <div class="rate_star">
      <div class="rate—title">平均服务态度</div>
      <el-rate v-model="value" disabled show-score text-color="#ff9900" score-template="{value}"> </el-rate>
    </div>
    <div class="rate_star">
      <div class="rate—title">平均服务质量</div>
      <el-rate v-model="value" disabled show-score text-color="#ff9900" score-template="{value}"> </el-rate>
    </div> -->
  </div>
</template>

<script>
import NoData from './NoData.vue'

export default {
  name: 'RateLevel',
  components: { NoData },
  props: {
    rateList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      value: 4.5
    }
  },
  computed: {},
  watch: {},
  created() {},
  methods: {}
}
</script>

<style scoped lang="scss">
.RateLevel {
  width: 416px;
  height: 271px;
  background: linear-gradient(180deg, rgba(255, 162, 61, 0) 0%, rgba(250, 202, 88, 0.08) 100%), #f7f9fc;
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
  .rate_star {
    display: flex;
    align-items: center;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #222222;
    // line-height: 22px;
    text-align: left;
    font-style: normal;
    margin-bottom: 20px;
    .rate—title {
      margin-right: 28px;
    }
  }
}
.el-divider--horizontal {
  margin: 9px 0;
  margin-bottom: 29px;
}
</style>
<style>
.el-rate {
  height: 28px;
}
.RateLevel .el-rate__icon {
  font-size: 28px !important;
}
</style>
