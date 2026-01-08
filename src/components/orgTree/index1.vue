<template>
  <div :class="[isOrgTreeCollapse ? 'tree-wrap-hide' : '', 'tree-wrap']">
    <el-input
      placeholder="输入关键字进行过滤"
      v-model="filterText"
      size="small"
      class="search-box"
      prefix-icon="el-icon-search"
      @input="choangeText"
      :maxlength="20"
      :clearable="true"
    ></el-input>
    <el-tree
      ref="tree"
      node-key="orgId"
      current-node-key="orgId"
      :data="treeData"
      :highlight-current="true"
      :props="defaultProps"
      :filter-node-method="filterNode"
      :expand-on-click-node="false"
      :default-expanded-keys="[orgId]"
      @current-change="treeSelect"
    >
      <span class="custom-tree-node" slot-scope="{ node }">
        <span>{{ node.label }}</span>
      </span>
    </el-tree>
    <div
      :class="[isOrgTreeCollapse ? 'collapse-expand-btn' : '', 'expand-btn']"
      @click="orgTreeCollapse"
    >
      <div class="arrow"></div>
    </div>
  </div>
</template>

<script>
import { mapState, mapMutations } from "vuex";
export default {
  data() {
    return {
      treeData: [], // 组织结构
      filterText: "", // 模糊搜索
      defaultProps: {
        children: "children",
        label: "orgName",
        id: "orgId"
      },
      orgId: null,
      isOrgTreeCollapse: false
    };
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    }
  },
  mounted() {
    // this.$httpServer
    //   .orgAllChildrenTree({ parentOrgId: this.userInfo.orgId })
    //   .then(res => {
    //     if (res.code == 0) {
    //       this.treeData = res.data ? [res.data] : [];
    //       this.orgId = this.treeData[0].orgId;
    //       this.$emit("selectOrg", this.orgId);
    //       this.$nextTick(() => {
    //         this.$refs.tree.setCurrentKey(this.orgId);
    //       });
    //     }
    //   });
  },

  components: {},

  computed: {
    ...mapState({
      // globalOrgId: state => state.org.globalOrgId, // orgId
      // isOrgTreeCollapse: state => state.layout.isOrgTreeCollapse, // 菜单展开/收起开关
      // userInfo: state => state.user.userInfo // 用户信息
    })
  },

  methods: {
    choangeText(val) {
      const pattern = /^[A-Za-z0-9\u4e00-\u9fa5]*$/;
      if (!pattern.test(this.filterText)) {
        this.filterText = this.filterText.replace(
          /[^A-Za-z0-9\u4e00-\u9fa5]/g,
          ""
        );
      }
    },
    refreshTree() {
      // this.$httpServer
      //   .orgAllChildrenTree({ parentOrgId: this.userInfo.orgId })
      //   .then(res => {
      //     this.treeData = res.data ? [res.data] : [];
      //     this.orgId = this.treeData[0].orgId;
      //     this.$emit("selectOrg", this.orgId);
      //     this.$nextTick(() => {
      //       this.$refs.tree.setCurrentKey(this.orgId);
      //     });
      //   });
    },
    // 组织机构收起/展开
    orgTreeCollapse() {
      // this.setOrgTreeCollapse(!this.isOrgTreeCollapse);
    },
    // 组织机构切换
    treeSelect(data) {
      this.$emit("selectOrg", data.orgId);
      this.orgId = data.orgId;
      // this.$store.commit("setGlobalOrgId", { orgId: data.orgId });
    },
    // 树节点模糊搜索
    filterNode(value, data) {
      if (!value) {
        return true;
      }

      return data.orgName.indexOf(value) !== -1;
    },
    // 输入建议(联想)
    fetchSuggestions(queryString, cb) {
      const results = this.findNodesFromTree(
        this.treeData,
        { orgName: queryString },
        "children"
      );
      cb(results);
    },
    // 模糊搜索树节点
    findNodesFromTree(nodes, requires, childrenName) {
      const res = [];
      for (let i = 0; i < nodes.length; i++) {
        // 判断条件，塞入
        let isOk = true;
        for (const key in requires) {
          if (!nodes[i][key].includes(requires[key])) {
            isOk = false;
          }
        }
        if (isOk) {
          res.push(nodes[i]);
        }
        // 有子节点，去遍历
        if (nodes[i][childrenName]) {
          const result = this.findNodesFromTree(
            nodes[i][childrenName],
            requires,
            childrenName
          );
          Array.prototype.push.apply(res, result);
        }
      }
      if (res.length > 0) {
        return res;
      }

      return null;
    },
    // ...mapMutations(["setOrgTreeCollapse"])
  }
};
</script>
<style lang="scss" scoped>
.tree-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 18.7%;
  max-width: 304px;
  height: 100%;
  border: 1px solid #e5e5e5;
  border-top: 0;
  margin-right: 0px;
  padding: 16px;
  // overflow: hidden;
  // display: inline-block;
  // vertical-align: top;
  background-color: #fff;
  transition-duration: 500ms;
  .search-box {
    margin-bottom: 16px;
  }
  .expand-btn {
    position: absolute;
    top: 50%;
    margin-top: -10px;
    right: -10px;
    width: 20px;
    height: 20px;
    background: #f4f6f9;
    border: 1px solid #ccd5e1;
    border-radius: 50%;
    cursor: pointer;
    &:hover {
      background: #e6eaef;
      border: 1px solid #cbd4e0;
      // .arrow {
      //   width: 100%;
      //   height: 100%;
      //   @include arrow("left", 5px, 5px, #757e89, #e6eaef, 7px, 5px, 4px, 4px);
      // }
    }
    // .arrow {
    //   width: 100%;
    //   height: 100%;
    //   @include arrow("left", 5px, 5px, #acb3bd, #f4f6f9, 7px, 5px, 4px, 4px);
    // }
  }
  .collapse-expand-btn {
    .arrow {
      transform: rotate(180deg);
      // @include arrow('right', 7px, 5px, #CED7E2, #F4F6F9, 2px, 0px, 0px, 0px);
    }
  }
}
.tree-wrap-hide {
  width: 0%;
  padding-left: 6px;
  padding-right: 6px;
  border: 0;
  .search-box {
    ::v-deep .el-input__inner {
      display: none;
    }
    ::v-deep .el-input__prefix {
      display: none;
    }
  }
}
::v-deep .el-icon-search:before {
  // color: $title;
  position: relative;
  top: 1px;
}
::v-deep .el-input--prefix .el-input__inner {
  padding-left: 34px;
}
::v-deep
  .el-tree--highlight-current
  .el-tree-node.is-current
  > .el-tree-node__content {
  position: relative;
  background: #f3f9f6;
  color: #51b782;
}

::v-deep .el-tree {
  width: 100%;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

::v-deep .el-tree > .el-tree-node {
  display: inline-block;
  min-width: 100%;
}

::v-deep .el-tree-node__content {
  height: 32px;
  margin-bottom: 4px;
  font-size: 14px;
  color: #333;
  font-weight: 400;
}
::v-deep .el-tree-node__content:hover {
  background: #ffffff #f2f4f8;
}
::v-deep
  .el-tree--highlight-current
  .el-tree-node.is-current
  > .el-tree-node__content {
  background: #f3f9f6;
  color: #51b782;
  font-weight: 400;
}
</style>
