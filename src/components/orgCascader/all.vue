<template>
  <div class="org-cascader-component">
    <el-cascader
      :show-all-levels="false"
      ref="cascaderRef"
      :props="cascaderProps"
      :options="filteredTreeData"
      :clearable="clearable"
      :value="curValue"
      @change="changeOrg"
      :disabled="disabled"
      :size="size"
      :placeholder="placeholder"
      :collapse-tags="collapseTags"
      filterable
    />
  </div>
</template>

<script>
import ApiFilingApply from "@/apis/filingApply"
// import ApiZuulOrg from '@/api/zuul/org'
const lazyLoad = function(node, resolve) {
  const { data } = node;
  if (!node.level) {
    const nodes = [{ label: this.orgName, value: this.orgId }];
    resolve(nodes);
  } else {
    const id = data && data.value ? data.value : "";
    // 级数从0开始 0
    ApiZuulOrg.listChild({ orgId: id }).then(res => {
      const list = res.result || [];
      const nodes = list.map(node => {
        this.orgDataMap.set(node.id, node);
        return {
          label: node.name,
          value: node.id
        };
      });
      resolve(nodes);
    });
  }
};
function removeItemFromArray(arr, targetId) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].orgId === targetId) {
      arr.splice(i, 1);
      i--;
    } else if (Array.isArray(arr[i].children)) {
      removeItemFromArray(arr[i].children, targetId);
    }
  }
}

export default {
  name: "orgCascader",
  props: {
    value: String | Array,
    placeholder: {
      default: "请选择机构"
    },
    width: { type: [Number, String], default: 200 },
    orgId: String,
    orgName: String,
    multiple: Boolean,
    clearable: Boolean,
    collapseTags: {
      type: Boolean,
      default: true
    },
    filter: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: "small"
    },
    isFirstSelect: {
      type: Boolean,
      default: false
    },
    ///是否需要删除某些特定的type类型，例如 删除营业网点
    deleteType: {
      type: String,
      default: ""
    },
    filterId: {}
  },
  data() {
    return {
      treeData: [],
      orgDataMap: new Map(),
      cascaderProps: {
        checkStrictly: true,
        multiple: this.multiple,
        value: "orgId",
        label: "orgName",
        emitPath: false
      }
    };
  },
  computed: {
    curValue: {
      get() {
        return this.value;
      },
      set(val) {
        const id = Array.isArray(val) ? val[val.length - 1] : val;
        this.$emit("input", val, val && this.orgDataMap.get(id));
        this.$emit("change", val, val && this.orgDataMap.get(id));
      }
    },
    filteredTreeData() {
      if (this.filterId) {
        let treeData = this.$copyDeep(this.treeData);
        removeItemFromArray(treeData, this.filterId);
        treeData.forEach(node => {
          this.removeEmptyChildren(node);
        });
        return treeData;
      }
      return this.treeData;
    }
  },
  created() {
    this.queryOneBranchTree();
  },
  methods: {
    setOrgData(list) {
      list.forEach(item => {
        this.orgDataMap.set(item.orgId, item);
        item.children && item.children.length && this.setOrgData(item.children);
      });
    },
    clearData() {
      this.$refs.cascaderRef.$refs.panel.clearCheckedNodes();
    },

    filterChild(orgId) {
      this.$refs.cascaderRef.$refs.panel.clearCheckedNodes();
    },
    exportClear() {
      if (this.$refs["cascaderRef"]) {
        return this.$refs["cascaderRef"].$refs.panel.checkedValue || [];
      }
      return [];
    },
    removeEmptyChildren(node) {
      if (node.children && Array.isArray(node.children)) {
        // 递归处理每一个子节点
        node.children.forEach(child => {
          this.removeEmptyChildren(child);
        });

        // 如果当前节点的 children 为空数组，使用 delete 删除 children 属性
        if (node.children.length === 0) {
          delete node.children;
        }
      }
    },
    queryOneBranchTree() {
      const params = { parentOrgId: 0 }
      // console.log('getOrgAllChildrenTree-params', params, this.orgId)
      ApiFilingApply.orgAlltree(params).then(res => {
        console.log('queryOneBranchTree-res', res)
        this.treeData = res ? [res] : [];
        this.treeData.forEach(node => {
          this.removeEmptyChildren(node);
        });
        this.setOrgData(this.treeData);
      });
    },
    queryOrgTree() {
      this.$store
        .dispatch("orgTreeById", { orgId: this.orgId })
        .then(result => {
          // eslint-disable-next-line
          this.treeData = this.filter ? result[0].children : result || [];
          // eslint-disable-next-line
          const setOrgData = list => {
            for (let i = 0; i < list.length; i++) {
              const item = list[i];
              this.orgDataMap.set(item.id, item);
              if (this.deleteType && item.orgType === this.deleteType) {
                list.splice(i, 1);
                i--;
              }
              if (item.children && item.children.length) {
                setOrgData(item.children);
              } else {
                delete item.children;
              }
            }
          };
          const setOrgData2 = list => {
            for (let i = 0; i < list.length; i++) {
              const item = list[i];
              item.children && item.children.length
                ? setOrgData(item.children)
                : (item.leaf = false);
            }
          };
          setOrgData(this.treeData);
          setOrgData2(this.treeData);
          if (this.isFirstSelect) {
            this.$emit("initChangeOrg", this.treeData[0].id);
          }
        });
    },
    // 输入一个树形结构的对象数组和目标ID，输出包含ID和名称的路径链条数组。
    findPath(tree, targetId, path = []) {
      for (const node of tree) {
        if (node.id === targetId) {
          path.push({ id: node.id, name: node.name });
          return path;
        } else if (node.children && node.children.length) {
          const newPath = [...path, { id: node.id, name: node.name }];
          const result = this.findPath(node.children, targetId, newPath);
          if (result) {
            return result;
          }
        }
      }
      return null;
    },
    changeOrg(val) {
      this.curValue = val;
      if (val && val.length && !this.cascaderProps.multiple) {
        this.$nextTick(() => {
          this.$refs["cascaderRef"].toggleDropDownVisible(false);
        });
        let pathResult = this.findPath(this.treeData, val);
        // 当点击节点时获取不包含父节点的父级同级节点
        this.$emit("changeParentLevelList", val, pathResult);
      }
    },
    changeOrgPath(val) {
      let pathResult = this.findPath(this.treeData, val);
      this.$emit("changeParentLevelList", val, pathResult);
    }
  }
};
</script>

<style lang="scss">
.orgCascaderNew .el-radio__input.is-disabled .el-radio__inner {
  display: none !important;
}
::v-deep .org-cascader-component .el-cascader {
  width: 100%;
}
</style>
