<template>
  <div class="serve-selection-component">
    <!--    这个是服务站点的 组件， 写法和客户站点选择基本差不多-->
    <template v-for="(stationTree, index) in stationTreeList">
      <el-select
        class="select"
        :key="index"
        clearable
        :value="currentStations[index]"
        @change="(val) => changeStation(val, index)"
      >
        <el-option v-for="(option, i) in stationTree" :key="i" :value="option" :label="'站点' + option" />
      </el-select>
    </template>
  </div>
</template>

<script>
export default {
  name: 'treeSelection',
  data() {
    return {
      stationTreeList: []
    }
  },

  props: {
    stations: Array,
    //树结构支持 数组或者对象吧
    trees: Object | Array,
    childrenKey: {
      type: String,
      default: 'children'
    },
    labelKey: {
      type: String,
      default: 'label'
    },
    idKey: {
      type: String,
      default: 'label'
    }
  },
  computed: {
    currentStations: {
      get() {
        return this.stations
      },
      set(val) {
        this.$emit('update: stations', val)
      }
    }
  },
  mounted() {
    this.queryStations()
  },
  methods: {
    //level = 0,1,2,3
    changeStation(val, level) {
      //需要把值 splice 进去  为了逻辑一致性，不用v-model 用的是 :value
      this.currentStations.splice(level, 10, val)
      //这个地方需要判断下
      this.queryStations(level + 1)
    },
    // level 0 ,1,2,3
    queryStations(level = 0) {
      const base = [1, 2, 3, 4, 5, 6, 7, 8, 9]
      if (level === 0) {
        this.stationTreeList.splice(0, 1, base.map((item) => `${item}`))
      } else {
        let lastLevelStation = this.currentStations[level - 1]
        this.stationTreeList.splice(
          level,
          10,
          base.map((item) => {
            return lastLevelStation + item
          })
        )
      }
    }
  }
}
</script>

<style scoped lang="scss">
.serve-selection-component {
  .select {
    margin-right: 20px;
    margin-bottom: 10px;
  }
}
</style>
