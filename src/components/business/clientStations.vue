<template>
  <div class="client-stations-component" v-cLoading="loading">
    <div class="station-title">网点组织</div>
    <div class="tree-list">
      <el-tree
        :data="clientStations"
        node-key="id"
        ref="clientStationRef"
        :expand-on-click-node="false"
        highlight-current
        :current-node-key="keyId"
        @node-click="nodeClick"
        :props="{ label: 'name' }"
      />
    </div>
  </div>
</template>

<script>
import ApiCustomer from '@/apis/customer'
import $broadcast, { BroadcastTypes } from '../../script/broadcast'

export default {
  name: 'clientStations',
  data() {
    return {
      loading: false,
      clientStations: []
    }
  },
  props: {
    source: String
  },
  mounted() {
    this.queryStations()
    $broadcast.on(BroadcastTypes.updateClientTree, () => {
      this.queryStations()
    })
  },
  computed: {
    keyId() {
      return this.$route.query.nodeId
    }
  },
  methods: {
    queryStations() {
      this.loading = true
      ApiCustomer.customerTree({ source: this.source })
        .then((res) => {
          this.clientStations = res.result
          this.loading = false
          if (this.clientStations.length && !this.$route.query.nodeId) {
            this.$emit('node-change', this.clientStations[0])
            this.$nextTick(() => {
              this.$refs['clientStationRef'].setCurrentKey(this.clientStations[0].id)
            })
          } else if (this.$route.query.nodeId) {
            this.$nextTick(() => {
              this.$refs['clientStationRef'].setCurrentKey(this.$route.query.nodeId)
            })
          }
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    nodeClick(node) {
      this.$emit('node-change', node)
    }
  }
}
</script>

<style lang="scss">
@import 'tree';
</style>
<style scoped lang="scss">
.client-stations-component {
  padding: 20px 20px 50px;
  //min-height: 600px;
  //overflow: hidden;
  .station-title {
    font-size: 18px;
    font-weight: bold;
    padding: 0;
    padding-bottom: 10px;
  }
}
</style>
