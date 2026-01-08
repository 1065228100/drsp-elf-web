<template>
  <el-form-item :prop="prop || null" :label="title ? `${title}：` : null">
    <el-cascader v-model="curValue" :placeholder="placeholder || `请选择${title}`" :options="serviceStationList"
      :props="{ multiple: true, checkStrictly: true, value: 'id', label: 'name' }" :clearable="clearable"
      :show-all-levels="false" :collapse-tags="true" @change="getEngineerList"></el-cascader>
  </el-form-item>
</template>
<script>
import ApiCustomer from '@/apis/customer'
export default {
  name: 'ProviderMultiple',
  props: {
    title: String,
    value: Array,
    placeholder: String,
    width: String,
    clearable: {
      type: Boolean,
      default: true,
    },
    prop: String,
  },
  computed: {
    curValue: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
        this.$emit('change', val)
      }
    }
  },
  data() {
    return {
      serviceStationList: []
    }
  },
  mounted() {
    this.getServiceStation()
  },
  methods: {
    getServiceStation() {
      ApiCustomer.providerChildTree({})
        .then((res) => {
          this.serviceStationList = this.getTreeData(res.result)
        })
        .catch((err) => { })
    },
    getTreeData(data) {
      for (let i = 0; i < data.length; i++) {
        if (data[i].children.length < 1) {
          // 最后一级没有数据将children变成undefined
          data[i].children = undefined
        } else {
          // children不为空时继续调用该方法
          this.getTreeData(data[i].children)
        }
      }
      return data
    },
  },
}
</script>

<style scoped></style>
