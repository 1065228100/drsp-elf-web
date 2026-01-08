<!-- 新建工单内独享的网点选择 -->
<template>
  <div class="customer-select-component">
    <!-- <el-select :value="value" @input="inputItem" @change="changeItem" filterable :placeholder="placeholder || '请选择'">
      <el-option v-for="item in trees" :key="item.id" :label="item.name" :value="item.id" />
    </el-select> -->

    <el-cascader ref="cascader" :value="value" :options="trees" @change="changeItem" :placeholder="placeholder || '请选择'"
      :props="{ checkStrictly: true, label: 'name', value: 'id', }" :clearable="false">
    </el-cascader>
  </div>
</template>

<script>
import ApiInspection from '@/apis/inspection'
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
    placeholder: String
  },
  methods: {
    queryCustomerTree(maintainPlanId) {
      ApiInspection.getMaintainCustomerTreeList({ maintainPlanId })
        .then((res) => {
          this.loading = false
          this.trees = this.handleTree(res.result)
        })
        .catch((err) => {
          this.$log.error(err)
          this.loading = false
        })
    },
    handleTree(tree) {
      tree.forEach(v => {
        v.disabled = v.disable
        if (v.choice) v.disabled = true
        if (v.children && v.children.length) {
          this.handleTree(v.children)
        } else {
          v.children = null
        }
      })
      return tree
    },
    clearList() {
      console.log('123');
      this.trees = []
    },
    changeItem(id) {
      if (id) {
        const node = this.$refs.cascader.getCheckedNodes()
        this.$emit('change', id, node[0].data || {})
      } else {
        this.$emit('change', '', {})
      }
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
