<template>
  <div class="app-container main-page client-page">
    <!-- <div class="client-station-select">
      <templateTree @changeSelectItem='changeSelectItem'/>
    </div> -->
    <div class="page-content">
      <performanceSetList v-if="selectItem == 'performanceSet'" ref="performanceSetList" />
    </div>
  </div>
</template>

<script>
import templateTree from './component/templateTree'
import performanceSetList from './component/performanceSetList.vue'

export default {
  name: 'bankClientList',
  components: { templateTree, performanceSetList },
  data() {
    return {
      selectItem: 'performanceSet'
    }
  },
  created() { },
  methods: {
    changeSelectItem(selectItem) {
      this.selectItem = selectItem
    }
  }
}
</script>

<style scoped lang="scss">
.client-page {
  padding: 0;
  position: relative;

  .client-station-select {
    border-right: 1px solid #ccc;
    float: left;
    width: 260px;
    height: calc(100vh - 58px);

    /*定义滚动条轨道 内阴影+圆角*/
    &::-webkit-scrollbar-track {
      //box-shadow: inset 0 0 6px #f5f6f7;
      border-radius: 5px;
      background-color: #f5f6f7;
    }

    /*定义滚动条高宽及背景*/
    &::-webkit-scrollbar {
      width: 5px;
    }

    /*定义滚动条滑块*/
    &::-webkit-scrollbar-thumb {
      background-color: #606266;
      border-radius: 5px;
    }
  }

  .page-content {
    // height: calc(100vh - 105px);
    overflow-y: auto;

    .operation-line {
      padding: 20px 0;
    }

    position: relative;
    // margin-left: 260px;
  }
}
</style>
