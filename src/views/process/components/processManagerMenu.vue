<template>
  <div class="process-manager-menu-component contentSetting">
    <div class="process-title-line">
      <span class="title">{{ title || '项目设置' }}</span>
    </div>
    <div class="page-content">
      <!--      <div class="menu-list">-->
      <!--        <template v-for="(item, index) in ProcessManagerMenus">-->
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
import { ProcessManagerMenus } from '../../../config/enums'

export default {
  name: 'processManagerMenu',
  data() {
    return {
      ProcessManagerMenus
    }
  },
  props: {
    activeKey: String,
    title: String,
  },
  methods: {}
}
</script>

<style scoped lang="scss">
.process-manager-menu-component {
  display: flex;
  flex-direction: column;

  .process-title-line {
    padding: 10px 20px;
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
      padding: 10px 20px;
    }
  }
}</style>
