<template>
  <div class="order-menu-component">
    <div class="order-title-line">
      <span class="title">{{ pageTitle }}</span>
      <el-button type="primary" size="small" @click="tapNewOrder">新建工单</el-button>
    </div>
    <div class="page-content">
      <!--      <div class="menu-list">-->
      <!--        <template v-for="(item, index) in OrderMenuList">-->
      <!--          <div class="menu-item" @click="tapLink(item)" :class="{ active: activeKey === item.prop }" :key="index">-->
      <!--            {{ item.label }}-->
      <!--          </div>-->
      <!--        </template>-->
      <!--      </div>-->
      <div class="menu-page">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script>
import { OrderMenuList } from '@/config/enums'

export default {
  name: 'orderMenu',
  data() {
    return {
      OrderMenuList
    }
  },
  props: {
    activeKey: String,
    pageTitle: {
      type: String,
      default: '维修单'
    }
  },
  methods: {
    tapNewOrder() {
      this.$emit('onNewOrder')
    }
  }
}
</script>

<style scoped lang="scss">
.order-menu-component {
  flex: 1;
  display: flex;
  flex-direction: column;

  .order-title-line {
    height: 64px;
    padding: 15px 20px;
    padding-top: 0;
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #ccc;

    .title {
      height: 34px;
      line-height: 34px;
      font-weight: bold;
      font-size: 16px;
    }
  }

  .page-content {
    flex: 1;

    .menu-list {
      padding-top: 10px;
      height: 600px;
      float: left;
      width: 200px;
      border-right: 1px solid #eee;

      .menu-item {
        height: 40px;
        line-height: 40px;
        padding-left: 40px;
        cursor: pointer;

        &.active {
          background-color: rgba(16, 141, 233, 0.1);
          color: #108de9;
          border-right: 3px solid #108de9;
        }
      }
    }

    .menu-page {
      position: relative;
      margin: auto;
      /*margin-left: 200px;*/
      padding: 10px 42px;
    }
  }
}
</style>
