<template>
  <!-- <el-dialog title="文件下载" :visible.sync="show" width="800px" custom-class="contentSettingDialog"
    :close-on-click-modal="false" :before-close="() => beforeClose()"> -->
  <div class="file-wrap">
    <PageTitle :title="'工作内容'"></PageTitle>
    <h3>工单绩效合计：{{ totalScore }}</h3>
    <elf-table
      :column-rules="balanceTableRule"
      bold-head
      :data="performanceContents"
      align="left"
      style="margin-bottom: 20px"
    >
    </elf-table>
    <PageTitle :title="'绩效列表'"></PageTitle>
    <!-- <elf-table
      ref="elfTable"
      :column-rules="tableRules"
      bold-head
      :data="performanceData || []"
      align="left"
    ></elf-table> -->
    <!-- <el-table border :data="performanceData || []">
      <el-table-column prop="userName" label="工程师" width="100"></el-table-column>

      <el-table-column align="center" label="绩效值（审核）">
        <el-table-column align="center" prop="userName">
          <template slot="header">2024-09-03 </template>
        </el-table-column>
      </el-table-column>

      <el-table-column align="center" label="绩效值（修订）">
        <el-table-column align="center" prop="userName">
          <template slot="header"> 2024-09-03 </template>
        </el-table-column>
        <el-table-column align="center" prop="allocationRatio">
          <template slot="header"> 2024-09-03 </template>
        </el-table-column>
      </el-table-column>
    </el-table> -->
    <el-table
      border
      :data="performanceData"
      v-if="performanceData.length > 0"
      show-summary
      key="performanceData"
      :summary-method="getSummaries"
    >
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
                {{ `${row.reviseRecords[index].currentAllocationScore}(${row.reviseRecords[index].allocationRatio}%)` }}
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

  <!-- </el-dialog> -->
</template>

<script>
import PageTitle from '@/components/pageTitle'
import ElfTable from '@/components/elfTable/index'
// import Utils from '@/utils'
// import { downLoadTableRules, } from '@/views/inspectionOrder/inspectionProjects/formdes.js'

import dayjs from 'dayjs'
export default {
  name: 'performanceTable',
  props: ['performanceData', 'performanceContents', 'totalScore'],
  components: { PageTitle, ElfTable },
  data() {
    return {
      balanceTableRule: [
        { label: '工作指标', prop: 'typeName', width: '180px' },
        { label: '服务站绩效基础值（分）', prop: 'providerScore', width: '180px' },
        { label: '比例值系数(P)', prop: 'scale', width: '180px' },
        { label: '数量（个）', prop: 'typeCount', width: '100px' },
        { label: '小计', prop: 'calcScore' }
      ],
      // show: false,
      tableRules: [
        { label: '工程师', prop: 'userName' },
        { label: '绩效值', prop: 'allocationScore' },
        { label: '占比', prop: 'allocationRatio', render: (val) => `${val}%` }
      ],
      reviseRecords: [],
      approveRecords: [],
      dayjs
    }
  },
  mounted() {
    console.log(this.performanceData[0])
    setTimeout(() => {
      this.getTimeList()
    }, 500)
  },
  methods: {
    getTimeList() {
      const { reviseRecords, approveRecords } = this.performanceData[0]
      this.reviseRecords = reviseRecords || []
      console.log(this.reviseRecords)
      this.approveRecords = approveRecords || []
    },
    getSummaries(param) {
      const sums = ['合计']
      const arr = []
      const result = {}
      this.performanceData.forEach((item) => {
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
        // result[createTime].currentAllocationScore = parseFloat(result[createTime].currentAllocationScore).toFixed(2)
        // result[createTime].reviseScore = parseFloat(result[createTime].reviseScore).toFixed(2)
      })
      console.log(result)
      Object.values(result).forEach((item) => {
        item.currentAllocationScore = parseFloat(item.currentAllocationScore).toFixed(2)
        item.reviseScore = +parseFloat(item.reviseScore).toFixed(2)

        sums.push(
          // item.currentAllocationScore
          `${item.currentAllocationScore} ${
            item.reviseScore === 0 ? '' : item.reviseScore > 0 ? `(+${item.reviseScore})` : `(${item.reviseScore})`
          }`
        )
      })
      console.log(sums)
      return sums
    }
  }
}
</script>
<style lang="scss" scoped>
.file-wrap {
  position: relative;
}
h3 {
  position: absolute;
  right: 10px;
  top: 4px;
}
.redColor {
  color: #ff0000;
}
.greenColor {
  color: #00ff00;
}
</style>
