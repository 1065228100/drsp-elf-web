<template>
  <div class="device-type-component">
    <div class="title-line">
      <span class="title">巡检内容</span>
      <el-button type="primary" size="small" @click="tapBack">返回</el-button>
    </div>
    <div class="page-content">
      <div class="type-list">
        <div class="new-device-button">
          <el-button type="primary" @click="tapNewDevice" v-hasPermission="'createDeviceCategory'"
            >添加巡检设备分类</el-button
          >
        </div>
        <template v-for="(item, index) in typeList">
          <div class="type-item" @click="tapItem(item, index)" :class="{ active: activeKey === index }" :key="index">
            <span>{{ item.label }}</span>
            <el-button
              type="primary"
              class="device-edit-btn"
              icon="el-icon-edit"
              size="mini"
              circle
              @click.stop="$emit('editDevice', item.id, item.name)"
            />
          </div>
        </template>
      </div>
      <div class="type-page">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'deviceType',
  props: {
    activeKey: Number,
    typeList: Array
  },
  data() {
    return {}
  },
  methods: {
    tapBack() {
      this.$router.back()
    },
    tapItem(item, index) {
      this.$emit('tap', [item, index])
    },
    tapNewDevice() {
      this.$emit('new-device')
    }
  }
}
</script>

<style scoped lang="scss">
.device-type-component {
  flex: 1;
  display: flex;
  flex-direction: column;
  .title-line {
    height: 64px;
    padding: 15px 40px;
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

    .new-device-button {
      text-align: center;
      padding-bottom: 10px;
    }

    .type-list {
      padding-top: 10px;
      height: 600px;
      float: left;
      width: 200px;
      border-right: 1px solid #eee;
      .type-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 40px;
        line-height: 40px;
        padding: 0 30px;
        cursor: pointer;
        .device-edit-btn {
          display: none;
        }
        &.type-item:hover {
          .device-edit-btn {
            display: block;
          }
        }
        &.active {
          background-color: rgba(16, 141, 233, 0.1);
          color: #108de9;
          border-right: 3px solid #108de9;
        }
      }
    }
    .type-page {
      position: relative;
      margin: auto;
      margin-left: 200px;
      padding: 10px 42px;
    }
  }
}
</style>
