<!--
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-11-14 09:20:56
 * @LastEditors: JPF 1065228100@qq.com
 * @LastEditTime: 2024-11-14 13:36:10
 * @Description: 
-->
<template>
  <div class="orgtree" :class="{ 'orgtree-close': isCollapse }">
    <div class="orgtree-action fc" v-if="!isCollapse">
      <el-input placeholder="设备类型名称" v-model="filterText" suffix-icon="el-icon-search" clearable maxlength="20" />
    </div>
    <div class="tree" v-show="!isCollapse && isLoad">
      <el-tree
        ref="tree"
        node-key="groupId"
        current-node-key="groupId"
        :data="treeData"
        :highlight-current="true"
        :props="defaultProps"
        :filter-node-method="filterNode"
        :expand-on-click-node="false"
        :default-expanded-keys="['']"
        @current-change="treeSelect"
      >
        <div class="custom-tree-node fc" slot-scope="{ node, data }">
          <el-tooltip
            v-if="node.label.length > getFontLength(node.level)"
            class="item"
            effect="dark"
            :content="node.label"
            placement="right"
          >
            <div class="fc">
              <span class="item-label row-1" :style="`max-width: ${200 - node.level * 20}px;`">{{ node.label }}</span>
            </div>
          </el-tooltip>
          <div class="fc" v-else>
            <span class="item-label row-1">{{ node.label }}</span>
          </div>
        </div>
      </el-tree>
    </div>
    <div class="tree-load fcc" v-if="!isLoad">
      <i class="el-icon-loading"></i>
    </div>

    <div class="orgtree-collapse fcc" :class="{ 'orgtree-collapse-active': isCollapse }" @click="onClickCollapse">
      <img class="collapse-icon" src="@/assets/imgs/org/orgCollapse_icon.png" alt />
    </div>
  </div>
</template>

<script>
import ApiSystem from '@/apis/system'
import ApiOrder from '@/apis/order'
export default {
  name: 'ProductTree',
  data() {
    return {
      filterText: '',
      treeData: [
        {
          groupName: '全部设备类型',
          groupId: '',
          groupCode: '',
          children: []
        }
      ],

      defaultProps: {
        children: 'children',
        label: 'groupName'
      },
      loading: false,
      orgId: null,
      isLoad: false,
      isCollapse: false,
      disabled: false
    }
  },
  computed: {},
  props: {
    getInformatization: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    filterText(val) {
      console.log(val)
      this.$refs.tree.filter(val)
    }
  },
  mounted() {
    if (this.getInformatization) {
      this.getInformatizationEquipmentCategoryList()
    } else {
      this.getOrgAllChildrenTree()
    }
  },
  methods: {
    getFontLength(length) {
      return 14 - length
    },
    // 树节点模糊搜索
    filterNode(value, data) {
      console.log(value, data)
      if (!value) return true
      return data.groupName.indexOf(value) !== -1
    },
    async getOrgAllChildrenTree(isRefrsh) {
      try {
        const { result } = await ApiSystem.getEquipmentGroupList()
        result.forEach((item) => {
          item.children = []
        })
        this.treeData[0].children = [...result]
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey('')
        })
        this.isLoad = true
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.isLoad = true
      }
    },
    // 获取信息化器材分类列表
    async getInformatizationEquipmentCategoryList() {
      try {
        const { result } = await ApiOrder.getInformatizationEquipmentCategoryListAPI()
        result.forEach((item, index) => {
          item.groupId = item.relationGroupId + '-' + index
          item.groupCode = item.relationGroupId + '-' + index
          item.groupName = item.equipmentCategoryName
          item.children = []
        })

        this.treeData[0].children = [...result]
        this.$nextTick(() => {
          // const firstNode = this.treeData[0].children[0]
          // this.$refs.tree.setCurrentKey(firstNode.groupId)
          this.$refs.tree.setCurrentKey('')
          // this.$emit('selectOrg', firstNode)
        })
        this.isLoad = true
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.isLoad = true
      }
    },
    changeCollapse() {
      this.isCollapse = !this.isCollapse
      console.log(this.isCollapse)
      this.$emit('changeCollapse', this.isCollapse)
    },
    // 组织机构切换
    treeSelect(data) {
      this.$emit('selectOrg', data)
    },
    onClickCollapse() {
      this.isCollapse = !this.isCollapse
      this.$emit('onCollapse', this.isCollapse)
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
  height: calc(100vh - 60px);
  // overflow-y: auto;
  box-sizing: border-box;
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
    height: calc(100% - 60px);
    overflow-y: auto;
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
</style>
