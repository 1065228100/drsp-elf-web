<template>
  <div class="client-selection-component">
    <template v-for="(clientTree, index) in clientTreeList">
      <el-select class="select" :key="index" :value="currentClients[index]" @change="(val) => changeClient(val, index)">
        <el-option v-for="(option, i) in clientTree" :key="i" :value="option" :label="'客户' + option" />
      </el-select>
    </template>
  </div>
</template>

<script>
export default {
  name: 'clientSelection',
  data() {
    return {
      clientTreeList: []
    }
  },

  props: {
    clients: Array
  },
  computed: {
    currentClients: {
      get() {
        return this.clients
      },
      set(val) {
        this.$emit('update: clients', val)
      }
    }
  },
  mounted() {
    this.queryClients()
  },
  methods: {
    //level = 0,1,2,3
    changeClient(val, level) {
      //需要把值 splice 进去  为了逻辑一致性，不用v-model 用的是 :value
      this.currentClients.splice(level, 10, val)
      //这个地方需要判断下
      this.queryClients(level + 1)
    },
    // level 0 ,1,2,3
    queryClients(level = 0) {
      const base = [1, 2, 3, 4, 5, 6, 7, 8, 9]
      if (level === 0) {
        this.clientTreeList.splice(0, 1, base.map((item) => `${item}`))
      } else {
        let lastLevelClient = this.currentClients[level - 1]
        this.clientTreeList.splice(
          level,
          10,
          base.map((item) => {
            return lastLevelClient + item
          })
        )
      }
    }
  }
}
</script>

<style scoped lang="scss">
.client-selection-component {
  .select {
    margin-right: 20px;
    margin-bottom: 10px;
  }
}
</style>
