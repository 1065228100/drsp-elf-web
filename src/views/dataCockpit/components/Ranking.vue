<template>
  <div class="Ranking">
    <div class="Ranking-item" v-for="(item, index) in options" :key="index">
      <div class="Ranking-item-left">
        <div :class="{ bgc_first: index + 1 === 1, bgc_second: index + 1 === 2, bgc_third: index + 1 === 3 }">
          {{ index + 1 }}
        </div>
        {{ item.name }}
      </div>
      <div>{{ item.value }}{{ unit }}</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Ranking',
  components: {},
  props: {
    options: {
      type: Array,
      default: () => [],
    },
    unit: {
      type: String,
      default: '个',
    },
  },
  data() {
    return {}
  },
  computed: {},
  watch: {},
  created() {},
  methods: {},
}
</script>

<style scoped lang="scss">
.Ranking {
  //   background-color: pink;
  //   height: 220px;
  .Ranking-item {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    width: 402px;
    height: 32px;
    background: #ffffff;
    border-radius: 4px;
    margin-bottom: 8px;
    padding: 8px 12px;
    box-sizing: border-box;
    .Ranking-item-left {
      display: flex;
      div {
        position: relative;
        top: 2px;
        width: 16px;
        height: 16px;
        background: #d2e6ff;
        border-radius: 2px;
        text-align: center;
        line-height: 16px;
        color: #ffffff;
        margin-right: 15px;
      }
    }

    .bgc_first {
      background: #ff804d !important;
    }
    .bgc_second {
      background: #ffb243 !important;
    }
    .bgc_third {
      background: #f1c400 !important;
    }
  }
}
</style>
