<template>
  <div class="DataOverview">
    <p class="title">数据概览</p>
    <div class="data-overview-list">
      <div class="overview" v-for="(item, index) in dataOverviewList" :key="index" :class="`theme-${(index % 4) + 1}`">
        <p class="overview-title">{{ item.name }}</p>
        <countTo class="overview-num" :startVal="0" :endVal="item.num" :duration="1000"></countTo>
        <span class="overview-num" v-if="item.unit"> {{ item.unit }}</span>
        <el-popover
          width="300"
          v-if="item.popover"
          class="popover-img"
          placement="top-start"
          trigger="hover"
          :content="item.popover"
        >
          <template #reference>
            <img class="popover-img" src="../../../assets/imgs/dataCockpit/overview-popover.png" alt="" />
          </template>
        </el-popover>
      </div>
    </div>
  </div>
</template>

<script>
import countTo from 'vue-count-to'
export default {
  name: 'DataOverview',
  components: { countTo },
  props: {
    dataOverviewList: {
      type: Array,
      required: true,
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
.DataOverview {
  min-height: 151px;
  background: linear-gradient(to right bottom, #ffffff, #f7f9fc);
  border-radius: 12px;
  border: 1px solid rgba(240, 242, 245, 0.8);
  padding: 28px;
  box-sizing: border-box;
  margin-bottom: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);

  .title {
    width: auto;
    height: 32px;
    font-weight: 600;
    font-size: 20px;
    color: rgba(0, 0, 0, 0.85);
    line-height: 32px;
    text-align: left;
    font-style: normal;
    position: relative;
    padding-left: 18px;
    margin-bottom: 24px;
    letter-spacing: 0.5px;

    &::after {
      position: absolute;
      top: 50%;
      left: 0;
      content: '';
      width: 4px;
      height: 22px;
      background: linear-gradient(to bottom, #317dff, #1890ff);
      transform: translateY(-50%);
      border-radius: 4px;
      box-shadow: 0 2px 6px rgba(49, 125, 255, 0.2);
    }
  }

  .data-overview-list {
    margin-top: 16px;
    display: flex;
    align-items: stretch;
    flex-wrap: wrap;
    gap: 24px;

    .overview {
      width: 220px;
      flex-shrink: 0;
      min-height: 85px;
      border-radius: 12px;
      border: 1px solid rgba(211, 233, 255, 0.8);
      padding: 16px 24px;
      box-sizing: border-box;
      position: relative;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: pointer;
      backdrop-filter: blur(5px);

      &:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
        border-color: rgba(211, 233, 255, 0.9);
      }

      .popover-img {
        width: 32px;
        height: 20px;
        position: absolute;
        right: 0px;
        top: 0px;
        z-index: 10;
        opacity: 0.75;
        transition: all 0.3s ease;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));

        &:hover {
          opacity: 1;
          transform: scale(1.05);
        }
      }

      .overview-title {
        margin-bottom: 12px;
        font-size: 15px;
        line-height: 22px;
        opacity: 0.95;
        font-weight: 500;
        letter-spacing: 0.3px;
      }

      .overview-num {
        font-weight: 600;
        font-size: 28px;
        line-height: 38px;
        letter-spacing: 0.8px;
      }

      &.theme-1 {
        background: url('~@/assets/imgs/dataCockpit/data-overview-list1.png') 98% no-repeat,
          linear-gradient(245deg, rgba(242, 248, 255, 0.95), rgba(205, 229, 251, 0.95));
        background-size: auto, 100% 100%;
        .overview-title {
          color: #0869c1;
        }
        .overview-num {
          background: linear-gradient(to right, #0869c1, #0065c0);
          -webkit-background-clip: text;
          color: transparent;
          text-shadow: 0 2px 4px rgba(8, 105, 193, 0.1);
        }
      }

      &.theme-2 {
        background: url('~@/assets/imgs/dataCockpit/data-overview-list2.png') 98% no-repeat,
          linear-gradient(245deg, rgba(242, 255, 253, 0.95), rgba(205, 251, 244, 0.95));
        background-size: auto, 100% 100%;
        .overview-title {
          color: #28a095;
        }
        .overview-num {
          background: linear-gradient(to right, #28a095, #007f73);
          -webkit-background-clip: text;
          color: transparent;
          text-shadow: 0 2px 4px rgba(40, 160, 149, 0.1);
        }
      }

      &.theme-3 {
        background: url('~@/assets/imgs/dataCockpit/data-overview-list3.png') 98% no-repeat,
          linear-gradient(245deg, rgba(255, 248, 242, 0.95), rgba(251, 229, 205, 0.95));
        background-size: auto, 100% 100%;
        .overview-title {
          color: #da7a00;
        }
        .overview-num {
          background: linear-gradient(to right, #da7a00, #c56e00);
          -webkit-background-clip: text;
          color: transparent;
          text-shadow: 0 2px 4px rgba(218, 122, 0, 0.1);
        }
      }

      &.theme-4 {
        background: url('~@/assets/imgs/dataCockpit/data-overview-list4.png') 98% no-repeat,
          linear-gradient(245deg, rgba(255, 242, 242, 0.95), rgba(251, 205, 205, 0.95));
        background-size: auto, 100% 100%;
        .overview-title {
          color: #e35426;
        }
        .overview-num {
          background: linear-gradient(to right, #e35426, #e35324);
          -webkit-background-clip: text;
          color: transparent;
          text-shadow: 0 2px 4px rgba(227, 84, 38, 0.1);
        }
      }
    }
  }
}
</style>
