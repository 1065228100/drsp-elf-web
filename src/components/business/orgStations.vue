<template>
  <div class="org-stations-component" v-cLoading="loading">
    <div class="station-title">{{ sectionTitle }}</div>
    <div class="tree-list">
      <el-tree
        :data="orgStations"
        node-key="id"
        ref="orgStationRef"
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
import ApiProvider from '@/apis/provider'
import $broadcast, { BroadcastTypes } from '@/script/broadcast'
export default {
  name: 'orgStations',
  data() {
    return {
      orgStations: [],
      loading: false
    }
  },
  props: {
    sectionTitle: {
      type: String,
      default: '网点组织'
    }
  },
  computed: {
    keyId() {
      return this.$route.query.nodeId
    }
  },
  mounted() {
    this.queryStation()
    //注册监听是否存在 station 发生变化
    $broadcast.on(BroadcastTypes.updateProviderTree, () => {
      this.queryStation()
    })
  },
  methods: {
    queryStation() {
      this.loading = true
      ApiProvider.providerTree()
        .then((res) => {
          this.orgStations = res.result
          this.loading = false
          if (!this.$route.query.nodeId && this.orgStations.length) {
            this.$emit('node-change', this.orgStations[0])
            this.$nextTick(() => {
              this.$refs['orgStationRef'].setCurrentKey(this.orgStations[0].id)
            })
          } else if (this.$route.query.nodeId) {
            this.$nextTick(() => {
              this.$refs['orgStationRef'].setCurrentKey(this.$route.query.nodeId)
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
.org-stations-component {
  padding: 20px;
  overflow: hidden;
  .station-title {
    font-size: 18px;
    font-weight: bold;
    margin-bottom: 10px;
  }
}
</style>
