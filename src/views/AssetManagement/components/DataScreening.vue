<!-- 数据显示 -->
<template>
  <div>
    <div class="data_screening">
      <div class="item" v-for="(item, index) in dataScreeningList" :key="index">
        <div class="item_title">
          <h2>{{ item.name }}</h2>
        </div>
        <div class="item_num">
          <count-to :start-val="0" :end-val="item.curPeriodValue" :duration="1000" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import CountTo from 'vue-count-to'
export default {
  name: 'DataScreening',
  components: {
    CountTo
  },
  props: {
    dataScreeningList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {}
  },
  computed: {},
  watch: {},
  created() {},
  methods: {}
}
</script>

<style scoped lang="scss">
.data_screening {
  display: flex;
  margin-bottom: 24px;
  white-space: nowrap;
  flex-wrap: wrap;
  gap: 20px;

  .item {
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    height: 120px;
    min-width: 240px;
    background: linear-gradient(145deg, #ffffff, #f8f9fa);
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
    border: 1px solid rgba(227, 229, 237, 0.6);
    margin: 0;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
    }
  }

  .item_title {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;

    h2 {
      font-size: 16px;
      color: #1f2937;
      font-weight: 500;
      margin: 0;
    }

    .item_proportion {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      color: #6b7280;
      padding: 4px 8px;
      background: rgba(243, 244, 246, 0.8);
      border-radius: 6px;

      .colorRed {
        color: #dc2626;
        font-weight: 500;
      }

      .colorGreen {
        color: #059669;
        font-weight: 500;
      }
    }
  }

  .item_num {
    font-size: 28px;
    color: #1f2937;
    font-weight: 600;
    margin: 0;
    line-height: 1.2;
  }
}
</style>
