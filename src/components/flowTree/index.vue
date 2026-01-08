<template>
  <div>
      <flowItem :item='item' v-for='(item, index) in flowList' :key='index' :isEnd='index == flowList.length - 1' :isStart='index == 0' />
  </div>
</template>

<script>
import flowItem from './flowItem'
export default {
  name: 'orgStations',
  components: {
    flowItem
  },
  data() {
    return {}
  },
  props: ['flowList'],
  computed: {},
  mounted() {},
  methods: {}
}
</script>

<style scoped lang="scss">
</style>
