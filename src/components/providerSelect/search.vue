<template>
  <div class="provider-select-component">
    <el-cascader
      ref="providerSelectRef"
      :value="value"
      :disabled="disabled"
      @input="inputItem"
      @change="changeItem"
      :options="trees"
      :props="{ checkStrictly: true, label: 'name', value: 'id', emitPath: isEmitPath }"
      :clearable="clearable"
      placeholder="请选择服务商"
    />
  </div>
</template>

<script>
import ApiProvider from '@/apis/provider'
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
      ApiProvider.providerAllTree()
        .then((res) => {
          this.loading = false
          this.trees = res.result || []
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
        })
        .catch(() => {
          this.loading = false
        })
    },
    inputItem(item) {
      this.$emit('input', item)
    },
    changeItem(item) {
      //关闭展开
      const refS = this.$refs['providerSelectRef']
      this.$emit('change', item)
      if (item && refS && refS.toggleDropDownVisible) {
        refS.toggleDropDownVisible()
      }
    }
  }
}
</script>

<style scoped lang="scss">
.provider-select-component {
  .el-cascader {
    width: 206px;
  }
}
</style>
