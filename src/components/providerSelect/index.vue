<template>
  <div class="provider-select-component">
    <el-cascader
      filterable
      :size="size"
      ref="cascader"
      :value="value"
      :disabled="disabled"
      @input="inputItem"
      @change="changeItem"
      :options="trees"
      :props="{ checkStrictly: true, label: 'name', value: 'id', emitPath: isEmitPath }"
      :clearable="clearable"
      :style="{ width: width }"
      :placeholder="placeholder"
    />
  </div>
</template>

<script>
import ApiProvider from '@/apis/provider'
import ApiCustomer from '@/apis/customer'
export default {
  name: 'providerSelect',
  data() {
    return {
      trees: [],
      loading: false
    }
  },
  props: {
    value: String,
    isEmitPath: Boolean,
    isFullTree: Boolean,
    disabled: Boolean,
    clearable: {
      type: Boolean,
      default: true
    },
    width: String,
    placeholder: String,
    provideData: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'small'
    }
  },
  computed: {},
  mounted() {
    !this.isFullTree && this.queryProviderTree()
    this.isFullTree && this.queryFullProviderTree()
  },
  methods: {
    queryFullProviderTree() {
      this.loading = true
      ApiCustomer.providerChildTree()
        .then((res) => {
          this.loading = false
          this.trees = res.result || []
          const setOrgData = (list) => {
            list.forEach((item) => {
              if (item.children && item.children.length) {
                setOrgData(item.children)
              } else {
                delete item.children
              }
            })
          }
          setOrgData(this.trees)
          this.$emit('getSuccess', this.trees)
        })
        .catch(() => {
          this.loading = false
        })
    },
    queryProviderTree() {
      this.loading = true
      ApiProvider.providerTree()
        .then((res) => {
          this.loading = false
          this.trees = res.result || []
          const setOrgData = (list) => {
            list.forEach((item) => {
              if (item.children && item.children.length) {
                setOrgData(item.children)
              } else {
                delete item.children
              }
            })
          }
          setOrgData(this.trees)
          this.$emit('getSuccess', this.trees)
        })
        .catch(() => {
          this.loading = false
        })
    },
    inputItem(item) {
      this.$emit('input', item)
    },
    findNodeById(treeData, id) {
      for (const node of treeData) {
        if (node.id === id) {
          return node
        }
        if (node.children && node.children.length > 0) {
          const foundNode = this.findNodeById(node.children, id)
          if (foundNode) {
            return foundNode
          }
        }
      }
      return null
    },
    changeItem(item) {
      //关闭展开
      const refS = this.$refs['cascader']
      this.$refs['cascader'].dropDownVisible = false
      if (this.provideData) {
        let selectData = this.findNodeById(this.trees, item)
        this.$emit('change', item, selectData)
      } else {
        this.$emit('change', item)
      }
      if (item && refS && refS.toggleDropDownVisible) {
        refS.toggleDropDownVisible()
      }
    },
    closeDropDownVisible() {
      this.$refs.cascader.dropDownVisible = false
    }
  }
}
</script>

<style scoped lang="scss">
.provider-select-component {
  .el-cascader {
    width: 100%;
  }
}
</style>
