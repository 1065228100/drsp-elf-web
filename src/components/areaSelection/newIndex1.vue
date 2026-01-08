<template>
  <div class='cascader'>
    <el-cascader v-model="curValue" :props="props" @change="change"></el-cascader>
  </div>
</template>

<script>
import ApiServiceProvider from '@/apis/serviceProvider'
export default {
  name: 'cascader',
  props: {
    value: [String, Number, Array]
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
  components: {},
  data() {
    const _this = this
    return {
      props: {
        lazy: true,
        async lazyLoad(node, resolve) {
          let res
          console.log('lazyLoad1', node, resolve)
          if (node.level === 0) {
            console.log('????', node)
            res = await ApiServiceProvider.getGeoAreaList({ parentAreaId: 0 })
          } else {
            console.log('????11', node)
            const ids = node.value.split('/')
            res = await ApiServiceProvider.getGeoAreaList({ parentAreaId: ids[1] })
          }
          const _areaList = res.result.map(item => ({
            value: `${item.areaName}/${item.areaId}`,
            label: item.areaName,
            leaf: node.level >= 2
          }));
          console.log('_areaList', _areaList)
          resolve(_areaList)
        }
      }
    };
  },
  methods: {
    change(e) {
      this.$emit('change', e)
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .el-cascader {
  height: 32px;
}

::v-deep .el-cascader input {
  height: 32px;
}
</style>
