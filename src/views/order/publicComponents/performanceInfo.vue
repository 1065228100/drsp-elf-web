<!--
 * @Descripttion: 绩效信息
 * @Author: hehua
 * @Date: 2024-06-04 11:10:32
 * @LastEditors: git config user.name 
 * @LastEditTime: 2024-11-22 16:32:40
-->

<template>
  <el-row class="repairContainer">
    <div class="repairContainer-titleBox fbc">
      <p class="repairContainer-title">绩效信息</p>
      <span style="font-size: 16px; font-weight: 700"> 工单绩效合计：{{ performance.totalScore }}</span>
    </div>
    <div class="collapse">
      <!-- 量化 -->
      <performance-item
        v-if="quantitativePerformanceContents && quantitativePerformanceContents.length"
        title="量化绩效"
        :table-data="performance.quantitativePerformanceContents"
      />
      <!-- 非量化 -->
      <performance-item
        v-if="nonQuantitativePerformanceContents && nonQuantitativePerformanceContents.length"
        title="非量化绩效"
        :table-data="nonQuantitativePerformanceContents"
      />
      <div
        class="collapse-item"
        @click="recordShow = !recordShow"
        v-if="performance.performanceRecords && performance.performanceRecords.length"
      >
        <div class="item-action fc">
          <i class="el-icon-caret-right" :class="{ 'el-icon-show': recordShow }"></i>
          <p class="item-action-title">绩效分配</p>
        </div>
        <div @click.stop class="item-content" :class="{ 'item-content-show': recordShow }">
          <!-- <elf-table :column-rules="contentTableRule" bold-head :data="performance.performanceRecords" align="left" /> -->
          <el-table border :data="performance.performanceRecords" show-summary :summary-method="getSummaries">
            <el-table-column prop="userName" label="工程师" fixed width="100"></el-table-column>

            <el-table-column align="center" label="绩效值（审核）">
              <el-table-column
                align="center"
                prop="allocationScore"
                v-for="(item, index) in approveRecords"
                :key="item.createTime"
                min-width="200"
              >
                <template slot="header">{{ dayjs(+item.createTime).format('YYYY-MM-DD HH:mm:ss') }}</template>
                <template slot-scope="{ row }">
                  {{
                    row.approveRecords[index].allocationScore !== null
                      ? `${row.approveRecords[index].allocationScore}(${row.approveRecords[index].allocationRatio}%)`
                      : '--'
                  }}
                </template>
              </el-table-column>
            </el-table-column>

            <el-table-column align="center" label="绩效值（修订）" v-if="reviseRecords.length !== 0">
              <el-table-column
                align="center"
                prop="currentAllocationScore"
                v-for="(item, index) in reviseRecords"
                :key="item.createTime"
                min-width="200"
              >
                <template slot="header">{{ dayjs(+item.createTime).format('YYYY-MM-DD HH:mm:ss') }}</template>
                <template slot-scope="{ row }">
                  <div v-if="row.reviseRecords[index].currentAllocationScore !== null">
                    <span>
                      {{
                        `${row.reviseRecords[index].currentAllocationScore}(${row.reviseRecords[index].allocationRatio}%)`
                      }}
                    </span>
                    <span
                      v-if="row.reviseRecords[index].reviseScore !== 0"
                      :class="{
                        redColor: row.reviseRecords[index].reviseScore > 0,
                        greenColor: row.reviseRecords[index].reviseScore < 0
                      }"
                      >{{ row.reviseRecords[index].reviseScore }}</span
                    >
                  </div>
                  <span v-else>--</span>
                </template>
              </el-table-column>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </el-row>
</template>

<script>
import ElfTable from '@/components/elfTable'
import dayjs from 'dayjs'
import PerformanceItem from './performanceItem.vue'

export default {
  name: 'useEquipe',
  components: { ElfTable, PerformanceItem },
  props: ['performance'],
  data() {
    return {
      contentTableRule: [
        { label: '工程师', prop: 'userName' },
        { label: '绩效值', prop: 'allocationScore' },
        { label: '占比', prop: 'allocationRatio', render: (val) => `${val}%` }
      ],
      recordShow: true,
      dayjs
    }
  },
  created() {
    this.getTimeList()
  },
  computed: {
    // 量化绩效
    quantitativePerformanceContents() {
      return this.performance.quantitativePerformanceContents
    },
    // 非量化绩效
    nonQuantitativePerformanceContents() {
      return this.performance.performanceContents
    }
  },
  methods: {
    /**
     * 获取时间列表
     * 该方法用于根据性能记录初始化修改记录和批准记录
     * 当性能记录存在且不为空时，会取第一个性能记录的修改记录和批准记录
     * 如果性能记录为空，则将修改记录和批准记录置为空数组
     */
    getTimeList() {
      // 检查性能记录是否为数组且不为空
      if (Array.isArray(this.performance.performanceRecords) && this.performance.performanceRecords.length > 0) {
        // 获取第一个
        const firstRecord = this.performance.performanceRecords[0]
        // 初始化修改记录，如果不存在则置为空数组
        this.reviseRecords = firstRecord.reviseRecords || []
        // 初始化批准记录，如果不存在则置为空数组
        this.approveRecords = firstRecord.approveRecords || []
      } else {
        // 如果记录为空，将修改记录和批准记录置为空数组
        this.reviseRecords = []
        this.approveRecords = []
      }
    },

    getSummaries(param) {
      const sums = ['合计']
      const arr = []
      const result = {}
      this.performance.performanceRecords.forEach((item) => {
        arr.push(...item.approveRecords)
        arr.push(...item.reviseRecords)
      })

      arr.forEach((item) => {
        if (!item.createTime) {
          console.error('createTime is missing:', item)
          return
        }

        const createTime = item.createTime

        if (!result[createTime]) {
          result[createTime] = {
            currentAllocationScore: 0,
            reviseScore: 0
          }
        }

        result[createTime].currentAllocationScore += item.currentAllocationScore || 0

        result[createTime].reviseScore += item.reviseScore || 0
      })

      Object.values(result).forEach((item) => {
        item.currentAllocationScore = parseFloat(item.currentAllocationScore).toFixed(2)
        item.reviseScore = +parseFloat(item.reviseScore).toFixed(2)
        sums.push(
          `${item.currentAllocationScore} ${
            item.reviseScore === 0 ? '' : item.reviseScore > 0 ? `(+${item.reviseScore})` : `(${item.reviseScore})`
          }`
        )
      })

      return sums
    }
  }
}
</script>
<style lang="scss" scoped>
.repairContainer {
  margin-top: 18px;
  background: #ffffff;
  // box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  border-radius: 4px;
  padding-bottom: 20px;

  .repairContainer-titleBox {
    padding: 20px 0;
    margin: 0 20px;
    padding-left: 7px;

    .repairContainer-title {
      width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 18px;
      color: rgba(0, 0, 0, 0.9);
      line-height: 25px;
      text-align: left;
      font-style: normal;
      position: relative;

      &::after {
        position: absolute;
        top: 5px;
        left: -10px;
        content: '';
        width: 4px;
        height: 16px;
        background-color: #317dff;
      }
    }
  }

  .collapse {
    padding: 0 20px;
  }
}
.redColor {
  color: #ff0000;
}
.greenColor {
  color: #00ff00;
}
.collapse-item {
  margin-bottom: 20px;
  cursor: pointer;
  width: 100%;
  background: linear-gradient(180deg, #f7f9fc 0%, rgba(247, 249, 252, 0) 100%);
  border-radius: 8px;
  border: 1px solid #dfe3ea;
  box-sizing: border-box;
  padding: 0 16px;
  transition: all 0.3s ease-in-out;

  &:nth-last-child(1) {
    margin-bottom: 0;
  }

  .item-action {
    height: 54px;

    .el-icon-caret-right {
      font-size: 16px;
      color: #9ea4ab;
      transition: all 0.3s ease-in-out;
    }

    .el-icon-show {
      transform: rotate(90deg);
    }

    .item-action-title {
      font-weight: 600;
      font-size: 16px;
      color: #000000;
      padding-left: 10px;
      user-select: none;
    }
    .total-score {
      margin-left: auto;
      color: #666;
      font-size: 14px;
    }
  }

  .item-content {
    height: 0;
    overflow: hidden;
  }

  .item-content-show {
    height: auto;
    margin-bottom: 12px;
    border: 1px solid #dfe3ea;
    border-bottom: none;
    border-radius: 5px;
  }
}
</style>
