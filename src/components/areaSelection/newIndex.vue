<template>
  <div>
    <el-cascader
      refs="area"
      v-model="myData"
      :placeholder="placeholder"
      :props="props"
      clearable
      :style="{width: width + 'px'}"
      :size="size"
      :disabled="disabled"
      @change="areaChange"
    ></el-cascader>
  </div>
</template>

<script>
import ApiServiceProvider from '@/apis/serviceProvider'

export default {
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    placeholder: '',
    // 级联选中数据
    data: {
      type: Array,
      default: () => {
        return []
      }
    },
    width: {
      default: ''
    },
    size: {
      default: 'small'
    }
  },
  watch: {
    data: {
      deep: true,
      immediate: true,
      handler(newV) {
        this.myData = newV
      }
    }
  },
  data() {
    return {
      myData: [],
      props: {
        lazy: true,
        value: 'newAreaId',
        label: 'areaName',
        leaf: 'isLeaf',
        lazyLoad: this.areaLazyLoad
      }
    }
  },
  created() {},
  components: {},
  computed: {},
  methods: {
    areaLazyLoad(node, resolve) {
      let id = (node && node.data && node.data.areaId) || 0
      ApiServiceProvider.getGeoAreaList({ parentAreaId: id }).then((res) => {
        let list = res.result.map((item) => {
          return {
            ...item,
            newAreaId: `${item.areaName}/${item.areaId}`
          }
        })
        resolve(list)
      })
    },
    areaChange(data) {
      this.$emit('update:data', this.myData)
    }
  }
}
</script>
<style scoped lang="scss">
.el-cascader {
  width: 100%;
}
::v-deep .el-cascader {
  height: 32px;
}

::v-deep .el-cascader input {
  height: 32px;
}

::v-deep .el-cascader--small {
  width: 100%;
}
</style>
