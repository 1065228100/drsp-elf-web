<template>
  <div class="customer-select-component">
    <el-select :value="value" @input="inputItem" @change="changeItem" filterable :placeholder="placeholder || '请选择'">
      <el-option v-for="item in trees" :key="item.id" :label="item.name" :value="item.id" />
    </el-select>
  </div>
</template>

<script>
import ApiCustomer from '@/apis/customer'
export default {
  name: 'customerSelect',
  data() {
    return {
      trees: [],
      loading: false
    }
  },
  props: {
    value: String | Number,
    isEmitPath: Boolean,
    isCurrent: Boolean,
    api: String,
    placeholder: String
  },
  mounted() {
    if (this.api === 'getCustomerInfo') {
      this.getCustomerInfo()
      return
    }

    this.queryCustomerTree()
  },
  methods: {
    getCustomerInfo() {
      this.loading = true
      return ApiCustomer.customerTreeWithProvider({ source: 'provider' })
        .then((res) => {
          this.loading = false
          this.trees = res.result || []
        })
        .catch(() => {
          this.loading = false
        })
    },
    getCustomerList() {
      return this.trees || []
    },
    queryCustomerTree() {
      // const queryPromise = this.isCurrent ? ApiCustomer.customerCurrentTree : ApiCustomer.customerTree
      // this.loading = true
      const params = this.isCurrent ? {} : { source: 'provider' }
      ApiCustomer.customerCurrentTree(params)
        .then((res) => {
          this.loading = false
          this.trees = res.result
          this.findNodeByInitialValue()
        })
        .catch((err) => {
          this.$log.error(err)
          this.loading = false
        })
    },
    valueChangeTrigger(callback) {
      const refS = this.$refs['customerSelectRef']

      this.$nextTick(() => {
        let nodes = refS.getCheckedNodes(true)
        let node = nodes && nodes.length ? nodes[0].data : {}
        let parentNode = null
        if (nodes && nodes.length && nodes[0].parent && nodes[0].parent.data) {
          parentNode = nodes && nodes.length ? nodes[0].parent.data : {}
        }
        callback(node, parentNode)
      })
    },
    findNodeByInitialValue() {
      if (this.value === '') {
        return
      }

      // this.valueChangeTrigger((node, parentNode) => {
      //   this.$emit('initial-change', this.value, node, parentNode)
      // })
    },
    inputItem(id) {
      this.$emit('input', id)
      // this.currentValue = item
    },
    changeItem(id) {
      //关闭展开
      const target = this.trees.find(item => item.id === id)
      this.$emit('change', id, target || {})
    }
  }
}
</script>

<style scoped lang="scss">
.customer-select-component {
  .el-cascader {
    width: 100%;
  }
}
</style>
