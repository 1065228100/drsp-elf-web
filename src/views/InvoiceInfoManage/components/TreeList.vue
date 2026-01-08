<template>
  <div class="orgtree" :class="{ 'orgtree-close': isCollapse }">
    <div class="orgtree-action fc" v-if="!isCollapse">
      <el-input
        :placeholder="placeholder || '机构名称/网点'"
        v-model="filterText"
        suffix-icon="el-icon-search"
        clearable
        maxlength="20"
      />
    </div>
    <div class="tree" v-show="!isCollapse && isDataReady">
      <el-tree
        ref="tree"
        node-key="tenantId"
        current-node-key="tenantId"
        :data="treeData"
        :highlight-current="true"
        :props="defaultProps"
        :filter-node-method="filterNode"
        :expand-on-click-node="false"
        :default-expanded-keys="defaultExpandedKeys"
        @current-change="treeSelect"
      >
        <div class="custom-tree-node fc" slot-scope="{ node, data }">
          <el-tooltip
            v-if="data.tenantName && data.tenantName.length > getFontLength(node.level)"
            class="item"
            effect="dark"
            :content="data.tenantName"
            placement="right"
          >
            <div class="fc">
              <img v-if="data.parentId == 0" class="orgIcon" src="@/assets/imgs/org/orgIcon1.png" alt srcset />
              <img v-else class="orgIcon" src="@/assets/imgs/org/orgIcon2.png" alt srcset />
              <span class="item-label row-1" :style="`max-width: ${200 - node.level * 20}px;`">{{
                data.tenantName
              }}</span>
              <div v-if="showOrgTag && data.pilotFlag" class="item-label-tag">试</div>
            </div>
          </el-tooltip>
          <div class="fc" v-else>
            <img v-if="data.parentId == 0" class="orgIcon" src="@/assets/imgs/org/orgIcon1.png" alt srcset />
            <img v-else class="orgIcon" src="@/assets/imgs/org/orgIcon2.png" alt srcset />
            <span class="item-label row-1">{{ data.tenantName }}</span>
            <div v-if="showOrgTag && data.pilotFlag" class="item-label-tag">试</div>
          </div>
        </div>
      </el-tree>
    </div>
    <div class="tree-load fcc" v-if="!isDataReady">
      <i class="el-icon-loading"></i>
    </div>
    <div class="tree-empty fcc" v-if="isDataReady && (!treeData || treeData.length === 0)">
      <span>暂无数据</span>
    </div>

    <div class="orgtree-collapse fcc" :class="{ 'orgtree-collapse-active': isCollapse }" @click="changeCollapse()">
      <img class="collapse-icon" src="@/assets/imgs/org/orgCollapse_icon.png" alt />
    </div>
  </div>
</template>

<script>
export default {
  name: 'TreeList',
  props: {
    placeholder: {
      type: String,
      default: ''
    },
    showTag: {
      type: Boolean,
      default: false
    },
    treeData: {
      type: Array,
      default: () => []
    },
    // 新增：默认选中的节点ID
    defaultSelectedId: {
      type: [String, Number],
      default: null
    },
    // 新增：默认展开的节点ID数组
    defaultExpandedIds: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      filterText: '',
      showOrgTag: this.showTag,
      defaultProps: {
        children: 'children',
        label: 'tenantName'
      },
      orgId: null,
      isCollapse: false
    }
  },
  computed: {
    // 数据是否准备就绪
    isDataReady() {
      return this.treeData && this.treeData.length > 0
    },
    // 默认展开的节点
    defaultExpandedKeys() {
      const keys = []
      if (this.orgId) {
        keys.push(this.orgId)
      }
      if (this.defaultExpandedIds && this.defaultExpandedIds.length > 0) {
        keys.push(...this.defaultExpandedIds)
      }
      return keys.length > 0 ? keys : null
    }
  },
  watch: {
    showTag: {
      handler(newVal) {
        this.showOrgTag = newVal
      },
      immediate: true
    },
    filterText(val) {
      if (this.$refs.tree) {
        this.$refs.tree.filter(val)
      }
    },
    treeData: {
      handler(newVal) {
        this.handleTreeDataChange(newVal)
      },
      deep: true,
      immediate: true
    },
    defaultSelectedId: {
      handler(newVal) {
        if (this.isDataReady) {
          this.$nextTick(() => {
            setTimeout(() => {
              this.setDefaultSelection()
            }, 100)
          })
        }
      },
      immediate: true
    }
  },
  mounted() {
    this.initTree()
  },
  methods: {
    getFontLength(length) {
      return 14 - length
    },
    // 树节点模糊搜索
    filterNode(value, data) {
      if (!value) {
        return true
      }
      return data.tenantName && data.tenantName.indexOf(value) !== -1
    },
    // 处理树数据变化
    handleTreeDataChange(newData) {
      if (newData && newData.length > 0) {
        this.$nextTick(() => {
          // 延迟一点时间确保树组件完全渲染
          setTimeout(() => {
            this.setDefaultSelection()
          }, 100)
        })
      }
    },
    // 设置当前节点
    setCurrentNode(nodeId) {
      if (this.$refs.tree && nodeId) {
        this.$refs.tree.setCurrentKey(nodeId)
        this.orgId = nodeId
      }
    },
    // 初始化树
    initTree() {
      if (this.isDataReady) {
        this.handleTreeDataChange(this.treeData)
      }
    },
    // 延迟设置选中状态，确保树组件完全渲染
    setDefaultSelection() {
      if (this.treeData && this.treeData.length > 0) {
        const targetNode = this.defaultSelectedId
          ? this.findNodeById(this.treeData, this.defaultSelectedId)
          : this.treeData[0]

        if (targetNode) {
          this.setCurrentNode(targetNode.tenantId)
          this.treeSelect(targetNode)
        }
      }
    },
    // 根据ID查找节点
    findNodeById(nodes, id) {
      for (const node of nodes) {
        if (node.tenantId === id) {
          return node
        }
        if (node.children && node.children.length > 0) {
          const found = this.findNodeById(node.children, id)
          if (found) {
            return found
          }
        }
      }
      return null
    },
    changeCollapse() {
      this.isCollapse = !this.isCollapse
      this.$emit('onCollapse', this.isCollapse)
    },
    // 组织机构切换
    treeSelect(data) {
      if (data) {
        this.$emit('selectCustomer', data)
        this.orgId = data.tenantId
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.orgtree {
  background-color: #fff;
  width: 257px;
  box-sizing: border-box;
  padding: 16px 0;
  border-right: 1px solid #eceef5;
  position: relative;
  transition: all 0.3s;

  .orgtree-action {
    padding: 0 16px;

    /deep/ .el-input .el-input__inner {
      height: 32px;
      line-height: 32px;
      background: #ffffff;
      border-radius: 4px;
      border: 1px solid #e5e6e8;
    }

    /deep/ .el-input__suffix {
      top: -4px;
    }

    .orgtree-action-add {
      margin-left: 8px;
      width: 32px;
      cursor: pointer;
    }
  }

  .tree {
    padding: 16px 16px 0;
    height: calc(100vh - 200px);
    overflow-y: auto;

    &::-webkit-scrollbar {
      width: 0 !important;
      /* 水平滚动条宽度为0 */
      height: 0 !important;
      background-color: transparent;
    }
  }

  .tree-load {
    width: 100%;
    height: 200px;

    .el-icon-loading {
      font-size: 30px;
      color: #cccdce;
    }
  }

  .orgtree-collapse {
    width: 24px;
    height: 24px;
    background: #ffffff;
    border-radius: 100px 0px 0px 100px;
    border: 1px solid #dfe0e4;
    position: absolute;
    top: 120px;
    right: 0;
    z-index: 99;
    cursor: pointer;
    transition: all 0.3s;

    img {
      width: 16px;
    }
  }

  .orgtree-collapse-active {
    right: -23px;
    border-radius: 0 100px 100px 0px;

    img {
      transform: rotate(180deg);
    }
  }
}

.orgtree-close {
  width: 0;
  padding: 0;
  border: none;
}

/deep/ .el-tree {
  background-color: #fff;
  height: 100%;

  .el-tree-node__content {
    height: 40px;
    border-radius: 4px;
  }
}

/deep/ .el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
  background-color: #f0f7ff;
  color: #317dff;
  font-size: 14px;
  font-family: PingFangSC-Medium;
  border-radius: 4px;

  .item-label {
    color: #317dff;
  }
}

.orgIcon {
  width: 16px;
  margin-right: 4px;
}

.item-label {
  color: rgba(0, 0, 0, 0.85);
}

.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content .item-label {
  color: #317dff;
}
.item-label-tag {
  display: flex;
  height: 20px;
  width: 20px;
  align-items: center;
  justify-content: center;
  margin-left: 10px;
  font-size: 10px;
  border-radius: 50%;
  color: #ffb40c;
  border: 1px solid #ffb40c;
}

.tree-empty {
  width: 100%;
  height: 200px;
  color: #999;
  font-size: 14px;
}
</style>
