<template>
  <div class="tree-transfer-component">
    <div class="tree-part">
      <el-tree
        :data="treeData"
        :props="defaultProps"
        @node-click="handleNodeClick"
        :show-checkbox="true"
        :check-strictly="true"
        @check-change="handleCheckChange"
        node-key="id"
        :default-checked-keys="[...value].map((item) => item.id)"
      />
    </div>
    <div class="operation-part"></div>
    <div class="selected-part">
      <template v-if="value.length">
        <template v-for="(item, index) in value">
          <div class="selected-row" :key="index">
            <div class="selected-row-label">{{ item[defaultProps['label']] }}</div>
          </div>
        </template>
      </template>
      <template v-else>
        <div class="selected-empty-tip">请从左侧列表添加</div>
      </template>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    treeData: Array,
    treeProps: Object,
    value: Array
  },
  data() {
    return {
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      selectedObj: {}
    }
  },
  methods: {
    handleNodeClick() {
      // 由handleAdd 阻止冒泡
    },

    handleCheckChange(data) {
      let selectedData = [...this.value]
      const repeatItem = selectedData.find((item) => item.id === data.id)
      if (repeatItem) {
        selectedData = selectedData.filter((item) => item.id !== data.id)
      } else {
        selectedData.push(data)
      }

      this.handleChange(selectedData)
    },

    handleChange(selectedData) {
      this.$emit('change', selectedData)
    }
  }
}
</script>

<style lang="scss" scoped>
.tree-transfer-component {
  display: flex;
  flex-direction: row;
  padding: 10px;
  height: 160px;
  background: #eee;

  .tree-part {
    flex: 1;
    background: #fff;
    overflow: scroll;

    >>> .tree-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;

      .tree-row-button {
        color: #409eff;
        padding-right: 6px;
      }
    }

    >>> .tree-row-selected {
      color: #999;

      .tree-row-button {
        color: #999;
        cursor: pointer;
      }
    }
  }

  .operation-part {
    width: 10px;
    // margin: 0 10px;
    text-align: center;
    color: #999;
  }

  .selected-part {
    flex: 1;
    overflow: scroll;

    background: #fff;

    .selected-row {
      padding: 6px;
      height: 26px;
      line-height: unset;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .selected-row-button {
        color: #666;
        cursor: pointer;
      }
    }

    .selected-empty-tip {
      color: #999;
      font-size: 14px;
      min-height: 60px;
      line-height: 60px;
      text-align: center;
    }
  }
}
</style>
