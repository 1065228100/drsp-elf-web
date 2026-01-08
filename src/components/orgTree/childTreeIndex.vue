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
    <div class="tree" v-show="!isCollapse && isLoad">
      <el-tree
        ref="tree"
        node-key="id"
        current-node-key="id"
        :data="treeData"
        :highlight-current="true"
        :props="defaultProps"
        :filter-node-method="filterNode"
        :expand-on-click-node="false"
        :default-expanded-keys="orgId ? [orgId] : null"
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
              <img v-if="data.parentId == 0" class="orgIcon" src="@/assets/imgs/org/orgIcon1.png" alt srcset />
              <img v-else class="orgIcon" src="@/assets/imgs/org/orgIcon2.png" alt srcset />
              <span class="item-label row-1" :style="`max-width: ${200 - node.level * 20}px;`">{{ node.label }}</span>
              <span v-if="showOrgTag && data.pilotFlag" class="item-label-tag">试</span>
            </div>
          </el-tooltip>
          <div class="fc" v-else>
            <img v-if="data.parentId == 0" class="orgIcon" src="@/assets/imgs/org/orgIcon1.png" alt srcset />
            <img v-else class="orgIcon" src="@/assets/imgs/org/orgIcon2.png" alt srcset />
            <span class="item-label row-1">{{ node.label }}</span>
            <span v-if="showOrgTag && data.pilotFlag" class="item-label-tag">试</span>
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
import ApiCustomer from '@/apis/customer'
import { mapState } from 'vuex'

export default {
  name: 'ChildTreeIndex',
  //source入参，type判断来源
  props: ['source', 'type', 'placeholder', 'showTag'],
  data() {
    return {
      filterText: '',
      treeData: [],
      showOrgTag: this.showTag,
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      loading: false,
      orgId: null,
      isLoad: false,
      isCollapse: false,
      disabled: false
    }
  },
  computed: {
    ...mapState({
      userInfo: (state) => state.user.userInfo
    })
  },
  watch: {
    showTag() {
      this.showOrgTag = this.showTag
    },
    filterText(val) {
      this.$refs.tree.filter(val)
    }
  },
  mounted() {
    this.getOrgAllChildrenTree()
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
      return data.name.indexOf(value) !== -1
    },
    async getOrgAllChildrenTree(isRefrsh) {
      try {
        const { result } = await ApiCustomer.providerChildTree({ source: this.source })
        this.treeData = result || []
        if (!isRefrsh) {
          this.treeSelect(this.treeData[0])
        }
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(this.orgId)
        })
        this.isLoad = true
      } catch (error) {
        this.isLoad = true
      }
    },
    changeCollapse() {
      this.isCollapse = !this.isCollapse
      this.$emit('changeCollapse', this.isCollapse)
    },
    // 组织机构切换
    treeSelect(data) {
      //做老版本兼容
      const _data = {
        ...data,
        orgId: data.id,
        orgName: data.name,
        parentOrgId: data.parentId,
        provinceId: data.province,
        cityId: data.city,
        countyId: data.area
      }
      //end
      this.$emit('selectOrg', _data)
      this.orgId = data.id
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
</style>
