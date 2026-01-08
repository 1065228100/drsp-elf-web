<template>
  <div class="fc area-select">
    <el-select
      style="width: 150px; margin-right: 10px"
      size="small"
      v-if="from === 'Outlets'"
      v-model="formData.source"
      placeholder="请选择客户类型"
      @change="providertypeChange"
    >
      <el-option v-for="(item, index) in customerTypeList" :key="item.key" :label="item.label" :value="item.key">
      </el-option>
    </el-select>

    <el-cascader
      ref="radioCascader"
      style="width: 170px"
      size="small"
      v-if="from === 'totalOrder'"
      :show-all-levels="false"
      placeholder="请选择服务站"
      :options="providerTree"
      :props="{ checkStrictly: true, value: 'id', label: 'name' }"
      :collapse-tags="true"
      @change="radioCascaderChange"
      v-model="providerIds"
    ></el-cascader>

    <el-cascader
      ref="cascader"
      style="width: 170px"
      size="small"
      v-else
      :show-all-levels="false"
      :collapse-tags="true"
      :placeholder="from == 'Outlets' ? '请选择客户' : '请选择服务站点'"
      :options="providerTree"
      :props="{ multiple: true, checkStrictly: true, label: 'name', value: 'id', emitPath: false }"
      @change="cascaderChange"
      v-model="formData.providerIds"
    ></el-cascader>

    <el-select
      style="width: 100px; margin-right: 10px"
      size="small"
      v-model="formData.orderType"
      placeholder="请选择事项单"
      @change="selectChange()"
    >
      <el-option v-for="(item, index) in orderTypeList" :key="item.key" :label="item.label" :value="item.key">
      </el-option>
    </el-select>
  </div>
</template>

<script>
import ApiProvider from '@/apis/provider'
import ApiCustomer from '@/apis/customer'
import { customerTypeList, orderTypeList } from '@/utils/enum'
export default {
  name: 'formItem',
  components: {},
  props: {
    from: {
      type: String,
      default: 'default' //default Outlets
    },
    pIds: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      providerIds: [],
      formData: {
        source: 'provider',
        providerIds: [],
        orderType: ''
      },
      customerTypeList: customerTypeList,
      orderTypeList: orderTypeList,
      providerTree: [],
      flatProviderTree: [],
      mockList: []
    }
  },
  created() {
    this.queryProviderTree()
  },
  watch: {
    pIds(val) {
      this.formData.providerIds = val ? [val] : []
      if (this.from === 'totalOrder' && val) {
        this.queryProviderTree().then((res) => {
          this.ctrhandle(val)
          const _a = this.flatProviderTree.find((item) => item.id == val)
          this.formData.pageOrgName = _a.name
          this.$emit('change', this.formData)
        })
      }
      if (this.from === 'default' && val) {
        this.$emit('change', this.formData)
      }
      if (val == '') {
        this.formData.source = 'provider'
        this.formData.orderType = ''
        this.queryProviderTree()
      }
    }
  },
  methods: {
    ctrhandle(id, nodes) {
      nodes = nodes || []
      const _t = this.flatProviderTree.find((item) => item.id == id)
      if (!_t) {
        this.providerIds = nodes
        return false
      } else {
        const _father = this.flatProviderTree.find((item) => item.id == _t.id)
        if (!_father) {
          this.providerIds = nodes
          return false
        } else {
          nodes.unshift(id)
          this.ctrhandle(_t.parentId, nodes)
        }
      }
    },
    async queryProviderTree() {
      return new Promise(async (resolve, reject) => {
        let res
        if (this.from !== 'Outlets') {
          res = await ApiProvider.providerTree()
        } else {
          res = await ApiCustomer.customerTree({ source: this.formData.source })
        }
        this.providerTree = res.result || []
        this.flatProviderTree = this.flatten(this.providerTree)
        if (this.from !== 'totalOrder') this.$emit('change', this.formData)
        resolve(1)
      })
    },
    radioCascaderChange(e) {
      this.formData.providerIds = [e[e.length - 1]]
      const _a = this.flatProviderTree.find((item) => item.id == this.formData.providerIds[0])
      this.formData.pageOrgName = _a.name
      this.$emit('change', this.formData)
      this.$refs.radioCascader && (this.$refs.radioCascader.dropDownVisible = false)
    },
    cascaderChange(e) {
      ///2023-09-18取消保存最后一个的逻辑
      // if (!e.length && this.providerTree.length > 0) {
      //   this.formData.providerIds = [this.providerTree[0].id]
      // }
      this.$emit('change', this.formData)
      this.$refs.cascader && (this.$refs.cascader.dropDownVisible = false)
    },
    async providertypeChange() {
      this.formData.providerIds = []
      let res
      if (this.from !== 'Outlets') {
        res = await ApiProvider.providerTree()
      } else {
        res = await ApiCustomer.customerTree({ source: this.formData.source })
      }
      this.providerTree = res.result || []
      this.flatProviderTree = this.flatten(this.providerTree)
      if (this.providerTree.length > 0) {
        if (this.from === 'totalOrder') {
          this.formData.providerIds = [this.providerTree[0].id]
          this.providerIds = [this.providerTree[0].id]
          this.formData.pageOrgName = this.providerTree[0].name
        }
      }
      this.$emit('providertypeChange', this.formData)
    },
    selectChange() {
      this.$emit('change', this.formData)
    },
    //平铺树
    flatten(tree) {
      let node,
        list = [...tree],
        nodes = []
      while ((node = list.shift())) {
        nodes.push(node)
        node.children && list.push(...node.children)
      }
      return nodes
    }
  }
}
</script>
<style lang="scss" scoped>
.el-cascader {
  width: 300px;
  margin-right: 10px;
}

.area-select {
  padding: 16px 10px 30px;
}

.fc {
  display: flex;
  align-items: center;
}
</style>
