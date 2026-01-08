<template>
  <div class="org-stations-component">
    <div class="station-title">配置类型</div>
    <div class="tree-list">
      <div style="margin-top: 10px">
        <div
          :class="selectKey == item.key ? 'selectItem' : ''"
          class="itemList"
          v-for="(item, index) in itemList"
          :key="item.key"
          @click="clickTab(item)"
        >{{ item.name }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'orgStations',
  data() {
    return {
      itemList: [
        // {
        //   key: 'orderSet',
        //   name: '工单配置'
        // },
        {
          key: 'performanceSet',
          name: '绩效设定'
        }
      ],
      selectKey: 'performanceSet'
    }
  },
  props: {},
  computed: {},
  mounted() {},
  methods: {
    clickTab(item) {
      this.selectKey = item.key
      this.$emit('changeSelectItem', item.key)
    }
  }
}
</script>
<style scoped lang="scss">
.org-stations-component {
  padding: 20px;
  overflow: hidden;
  .station-title {
    font-size: 18px;
    font-weight: bold;
    margin-bottom: 10px;
  }
  .itemList {
    margin: 0 0 4px;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 20px;
    padding: 6px 16px;
  }
  .itemList:not(.selectItem):hover {
    background: #f5f7fa;
  }
  .itemList:not(.selectItem) {
    cursor: pointer;
  }
  .selectItem {
    background: #f1f5ff;
    color: #0086fa;
    border-radius: 2px;
  }
}
</style>
