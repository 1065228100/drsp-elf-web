<template>
  <div class="order-total">
    <el-row :gutter="20" class="order-sta-row order-sta">
      <el-col :span="8" class="row-frist">
        <div class="order-sta-col">
          <p class="order-title">工单占比统计</p>
          <div class="order-subtit">
            <span>工单总量: {{ pieData.orderNumTotalNum }}</span>
            <span>已完成: {{ pieData.finishOrderTotalNum }}</span>
            <span>未完成: {{ pieData.notFinishTotalNum }}</span>
            <span>已关闭: {{ pieData.closeOrderTotalNum }}</span>
          </div>
          <div style="height: 196px;width: 100%;display:inline-block;">
            <topPie ref="topPie"/>
          </div>
        </div>
      </el-col>
      <el-col :span="8" class>
        <div class="order-sta-col">
          <p class="order-title">工单完成统计</p>
          <!-- <p class="order-subtit">单位：个</p> -->
          <div style="height: 196px;width: 100%;display:inline-block;padding-top: 20px;">
            <div class="completeItem" v-for="(item, index) in pieData.result" :key="index">
              <div class="complete-div">
                <span>{{ item.orderTypeName }}</span>
                <div class="comintro">
                  <p>
                    <span class="intro-icon" :style="{ backgroundColor: item.customColor }"></span>
                    已完成：{{ item.finishOrderNum }}
                  </p>
                  <p>
                    <span class="intro-icon gray-icon"></span>
                    未完成：{{ item.notFinishOrderNum }}
                  </p>
                  <p>
                    <span class="intro-icon pink-icon"></span>
                    已关闭：{{ item.closeOrderNum }}
                  </p>
                </div>
              </div>
              <el-progress
                class="com-progress"
                :text-inside="true"
                :stroke-width="14"
                :percentage="percentage(item)"
                :color="item.customColor"
                text-color="#fff"
              ></el-progress>
            </div>
            <!-- <bottomPie ref="bottomPie" /> 饼图-->
          </div>
        </div>
      </el-col>
      <el-col :span="8" class="row-last">
        <div class="order-taking order-sta-col">
          <div class="order-title">
            <p>工程师完工量</p>
            <p class="lookmore" @click="pagePush">查看更多</p>
          </div>
          <div class="order-table">
            <ul class="table-ul">
              <el-row class="table-li table-li-first">
                <el-col :span="6" style="text-align: center;">排名</el-col>
                <el-col :span="12">姓名</el-col>
                <el-col :span="6">完工工单</el-col>
              </el-row>
              <el-row v-for="(li, index) in tableList" :key="index" class="table-li">
                <el-col :span="6" style="text-align: center;  ">
                  <img
                    v-if="[0, 1, 2].includes(index)"
                    :src="getSortIcon(index)"
                    alt
                    width="24px"
                    height="24px"
                    style="vertical-align: middle;"
                  >
                  <span v-else class="sort-span">{{ index + 1 }}</span>
                </el-col>
                <el-col :span="12">
                  <p class="row-1">{{ li.name }}</p>
                </el-col>
                <el-col :span="6">{{ thousands(li.finishOrderNum) }}</el-col>
              </el-row>
            </ul>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import topPie from '../charts/topPie.vue'
export default {
  name: 'workOrderStatistics',
  props: {
    pieData: {
      type: Object,
      default: {
        orderNumTotalNum: 0,
        notFinishTotalNum: 0,
        result: []
      }
    },
    tableList: {
      type: Array,
      default: () => []
    },
    timeObj: {
      type: Object,
      default: () => {}
    }
  },
  components: { topPie },
  data() {
    return {
      orderStatic: {
        total: 123,
        unComTotal: 88
      },
      params: {}
    }
  },
  methods: {
    getSortIcon(index) {
      return require(`@/assets/imgs/NO${index + 1}.png`)
    },
    percentage(item) {
      const { finishOrderNum, orderNum } = item
      if (finishOrderNum == 0 || orderNum == 0) {
        return 0
      }
      const _f = (item.finishOrderNum / item.orderNum) * 100
      return Number(_f.toFixed(0))
    },
    // 数字千分位逗号分隔
    thousands(num) {
      if (num <= 0) return num
      var str = num.toString()
      var reg = str.indexOf('.') > -1 ? /(\d)(?=(\d{3})+\.)/g : /(\d)(?=(?:\d{3})+$)/g
      return str.replace(reg, '$1,')
    },
    goToPage(path) {
      this.$router.push('')
    },
    chartPie() {
      this.$refs.topPie.chartPie(this.pieData.result)
    },
    pagePush() {
      const _a = [this.timeObj.beginTime, this.timeObj.endTime, this.timeObj.queryTimeType]
      sessionStorage.setItem('allPersonBusyTimeObj', JSON.stringify(_a))
      this.$router.push({
        path: '/analyse/allPersonBusy'
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.lookmore {
  font-size: 12px;
  color: #165dff;
  line-height: 17px;
  cursor: pointer;
}

.order-total {
  height: 305px;
  width: 100%;
  // padding: 16px 0;
}

// 工单占比统计、
.order-sta {
  .order-subtit {
    padding: 10px 0;
    font-size: 12px;

    span {
      margin-right: 7px;
    }
  }

  .ordersta-col {
    border-left: 1px solid #e8e8e8;
    padding-left: 40px;
  }

  // 工单完成统计
  .completeItem {
    margin-bottom: 18px;

    .complete-div {
      font-size: 12px;
      color: #1d2129;
      display: flex;
      justify-content: space-between;
      padding-bottom: 2px;

      .comintro {
        display: flex;

        .intro-icon {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 1px;
          margin-right: 4px;
          margin-left: 10px;
        }

        .blue-icon {
          background: #56a5f3;
        }

        .gray-icon {
          background: #f0f3f9;
        }

        .pink-icon {
          background-color: #ec7f8c;
        }
      }
    }
  }
}

// 工程师接单量
.order-sta-row {
  width: 100%;
  display: flex;
  margin-left: 0 !important;
  margin-right: 0 !important;
  .row-frist {
    padding-left: 0px !important;
  }
  .row-last {
    padding-right: 0px !important;
  }
  .order-sta-col {
    height: 305px;
    background-color: #fff;
    padding: 16px;
    border-radius: 4px;
    box-sizing: border-box;
  }

  .order-title {
    color: #1d2129;
    font-size: 14px;
    font-family: PingFangSC-Medium;
    line-height: 20px;
    display: flex;
    justify-content: space-between;
  }

  .table-ul {
    margin-top: 16px;
  }

  .table-li {
    display: flex;
    font-size: 14px;
    height: 40px;
    line-height: 40px;
    border-top: 1px solid #e5e6e8;
  }

  .table-li-first {
    background: #f2f3f5;
    border: none;
  }

  .sort-span {
    display: inline-block;
    width: 20px;
    height: 20px;
    line-height: 20px;
    color: rgba(#000, 0.65);
    background: #f0f2f5;
    border-radius: 50%;
  }

  .complete-span {
    font-size: 12px;
    font-family: HelveticaNeue;
    color: #4e5969;
    line-height: 22px;
  }
}

// .row-1 {
//   white-space: nowrap;
//   text-overflow: ellipsis;
//   overflow: hidden;
//   word-break: break-all;
//   font-size: 12px;
// }
</style>
