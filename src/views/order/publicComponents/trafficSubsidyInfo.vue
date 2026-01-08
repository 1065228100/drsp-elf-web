<!--
 * @Descripttion: 交通补贴信息
 * @Author: hehua
 * @Date: 2024-06-04 11:10:32
 * @LastEditors: git config user.name 
 * @LastEditTime: 2024-11-22 16:32:40
-->

<template>
  <el-row class="trafficSubsidyInfo" v-if="showSubsidy && hasPerformanceSubsidyContents">
    <div class="trafficSubsidyInfo-titleBox fbc">
      <p class="trafficSubsidyInfo-title">交通补贴</p>
      <span style="font-size: 16px; font-weight: 700"> </span>
    </div>
    <div class="collapse">
      <div class="collapse-item" @click="recordShow = !recordShow">
        <div class="item-action fc">
          <i class="el-icon-caret-right" :class="{ 'el-icon-show': recordShow }"></i>
          <p class="item-action-title">补贴记录</p>
        </div>
        <div @click.stop class="item-content" :class="{ 'item-content-show': recordShow }">
          <PerformanceSubsidy
            :showTitle="false"
            style="background: #f7f9fb"
            :orderDetail="orderDetail"
          ></PerformanceSubsidy>
        </div>
      </div>
    </div>
  </el-row>
</template>

<script>
import PerformanceSubsidy from '@/views/order/publicComponents/performanceSubsidy/index.vue'
export default {
  name: 'trafficSubsidyInfo',
  props: ['orderDetail'],
  components: {
    PerformanceSubsidy
  },
  data() {
    return {
      recordShow: true
    }
  },
  computed: {
    trafficSubsidy() {
      return this.orderDetail.performance && this.orderDetail.performance.performanceSubsidyContents
    },
    hasPerformanceSubsidyContents() {
      return this.trafficSubsidy && this.trafficSubsidy.length > 0
    },
    showSubsidy() {
      return this.orderDetail.moduleConfig && this.orderDetail.moduleConfig.includes('SUBSIDY')
    }
  },
  methods: {}
}
</script>
<style lang="scss" scoped>
.trafficSubsidyInfo {
  margin-top: 18px;
  background: #ffffff;
  border-radius: 4px;
  padding-bottom: 20px;

  .trafficSubsidyInfo-titleBox {
    padding: 20px 0;
    margin: 0 20px;
    padding-left: 7px;

    .trafficSubsidyInfo-title {
      width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 18px;
      color: rgba(0, 0, 0, 0.9);
      line-height: 25px;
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
  }

  .collapse {
    padding: 0 20px;

    .collapse-item {
      margin-bottom: 20px;
      cursor: pointer;
      width: 100%;
      background: linear-gradient(180deg, #f7f9fc 0%, rgba(247, 249, 252, 0) 100%);
      border-radius: 8px;
      border: 1px solid #dfe3ea;
      box-sizing: border-box;
      padding: 0 16px;
      transition: all 0.3s ease-in-out;

      &:nth-last-child(1) {
        margin-bottom: 0;
      }

      .item-action {
        height: 54px;

        .el-icon-caret-right {
          font-size: 16px;
          color: #9ea4ab;
          transition: all 0.3s ease-in-out;
        }

        .el-icon-show {
          transform: rotate(90deg);
        }

        .item-action-title {
          font-weight: 600;
          font-size: 16px;
          color: #000000;
          padding-left: 10px;
          user-select: none;
        }
      }

      .item-content {
        height: 0;
        overflow: hidden;
      }

      .item-content-show {
        height: auto;
        margin-bottom: 12px;
        border: 1px solid #dfe3ea;
        border-bottom: none;
        border-radius: 5px;
      }
    }
  }
}
</style>
