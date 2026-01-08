<template>
  <div class="app-container main-page">
    <div class="page-title">新建工单</div>
    <div class="page-content">
      <div class="mark-line">请选择你需要建单的类型</div>
      <div class="create-list">
        <template v-for="(item, index) in createList">
          <div class="create-item" @click="linkCreate(item.url)" :key="index" v-hasPermission="item.permit">
            <img class="full-image" :src="item.icon">
            <div class="addWord">{{ item.label }}</div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import { PathKeys } from '../../config/componentList'

const createList = [
  {
    label: '新建维修单',
    url: PathKeys.RepairCreate,
    icon: '/static/imgs/repaire_create_icon.png',
    permit: 'createRepair'
  },
  {
    label: '新建巡检单',
    url: PathKeys.InspectionCreate,
    icon: '/static/imgs/inspect_create_icon.png',
    permit: 'createInspection'
  },
  {
    label: '新建事项单',
    url: PathKeys.ItemCreate,
    icon: '/static/imgs/item_create_icon.png',
    permit: 'createItem'
  },
  {
    label: '新建工程单',
    url: PathKeys.EngineeringCreate,
    icon: '/static/imgs/project_create_icon.png',
    permit: 'EngineeringCreate'
  }
]

export default {
  name: 'orderCreate',
  data() {
    return {
      createList
    }
  },
  methods: {
    linkCreate(target) {
      this.$perHistory.push(target)
    }
  }
}
</script>

<style scoped lang="scss">
.app-container {
  padding: 0;

  .page-title {
    height: 60px;
    font-size: 15px;
    font-weight: bold;
    line-height: 40px;
    border-bottom: 1px solid #ddd;
    padding: 10px 25px;
  }

  .page-content {
    padding: 15px 25px;

    .mark-line {
      font-size: 14px;
      color: #333;
      vertical-align: text-bottom;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: normal;
    }

    .addWord {
      font-size: 15px;
      color: #111;
      vertical-align: text-bottom;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: bold;
    }

    .create-list {
      padding: 10px 0;
      display: flex;

      .create-item {
        cursor: pointer;
        position: relative;
        width: 200px;
        height: 250px;
        margin-right: 30px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08);

        &:hover {
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        }

        .addWord {
          position: absolute;
          top: 190px;
          width: 100%;
          text-align: center;
        }
      }
    }
  }
}
</style>
