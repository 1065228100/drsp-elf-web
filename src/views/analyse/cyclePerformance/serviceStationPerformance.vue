<!--  服务站绩效管理   -->
<template>
  <div class="service-station-performance app-container main-page monitor-process-page contentSetting">
    <OrgTree class="treeBox" ref="orgTree" @selectOrg="selectOrg" placeholder="请输入机构名称查询" />

    <div class="page-content">
      <cycle-title-line @change="onClickFilter" />
      <el-divider />

      <div class="search-box">
        <div class="back_btn">
          <el-button v-show="$route.query.providerName" class="search-btn" size="mini" type="info" @click="goBack"
            >返回</el-button
          >
        </div>
        <!-- 导出和包含下级 -->
        <div class="export">
          <el-button
            class="mr8"
            size="mini"
            type="primary"
            :loading="exportLoading"
            v-hasPermission="'export'"
            @click="onExport"
            >导出</el-button
          >
          <el-button
            class="mr8"
            v-hasPermission="'registration'"
            size="mini"
            type="primary"
            @click="onClickRegistration"
            >服务站绩效 发放登记</el-button
          >
          <span style="padding-right: 10px">包含下级</span>
          <el-switch v-model="params.includeChildAll" @change="getTableData" />
        </div>
      </div>
      <!-- 工程师绩效-->
      <el-table
        border
        show-summary
        :summary-method="getSummaries"
        :data="tableData"
        ref="table"
        style="width: 100%"
        v-loading="tableLoading"
      >
        <el-table-column fixed="left" type="index" width="70" label="排名" />
        <el-table-column
          prop="providerName"
          align="center"
          label="服务站"
          min-width="200"
          fixed="left"
          :show-overflow-tooltip="true"
        >
          <template slot-scope="{ row }">
            <el-button type="text" style="color: #317dff; width: 100%" @click="reloadPage(row)">
              {{ row.providerName }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column align="center" prop="scoreTotal" min-width="130px" label="工单绩效总绩效" />
        <el-table-column align="center" prop="approveScoreTotal" min-width="130px" label="周期审核绩效" />
        <el-table-column align="center" prop="reviseScoreTotal" min-width="130px" label="周期修订绩效" />
        <el-table-column align="center" prop="engineerScoreTotal" min-width="110px" label="工程师绩效" />
        <el-table-column align="center" prop="providerScoreTotal" min-width="110px" label="服务站绩效" />
        <el-table-column align="center" prop="settledFlag" label="服务站绩效状态" min-width="140px">
          <template slot-scope="{ row }">
            <div class="not-issued" v-if="row.settledFlag === false">未核发</div>
            <div class="issued" v-else-if="row.settledFlag === true">已核发</div>
            <div v-else>--</div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <RegistrationDialog
      v-if="isShowDialog"
      :is-show.sync="isShowDialog"
      title="服务站绩效  发放登记"
      :time="params.endTime"
      :type="1"
      @confirm="getTableData"
    />
  </div>
</template>

<script>
import Pagination from '@/components/pagination/contentSettingStyle'
import ApiAnalyes from '@/apis/analyes'
import downLoadFile from '@/utils/downLoadFile'
import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import CycleTitleLine from './components/CycleTitleLine.vue'
import RegistrationDialog from './components/RegistrationDialog.vue'
import dayjs from 'dayjs'
export default {
  components: {
    Pagination,
    OrgTree,
    CycleTitleLine,
    RegistrationDialog
  },
  data() {
    return {
      tableData: [],
      tableLoading: false,
      total: 0,

      params: {
        providerId: '',
        beginTime: '',
        endTime: '',
        includeChildAll: true
      },
      exportLoading: false,
      isShowDialog: false // 是否显示登记弹框
    }
  },
  activated() {
    this.getTableData()
  },
  methods: {
    async selectOrg(e) {
      this.params.providerId = e.id
      await this.getTableData()
    },
    /**
     * 获取合计
     * @param param
     * @returns {*[]}
     */
    getSummaries(param) {
      // 统计合计
      const { columns, data } = param
      const sums = []
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = '-'
          return
        }
        if (index === 1) {
          sums[index] = '统计合计'
          return
        }

        if (index === 7) {
          sums[index] = ''
          return
        }
        const values = data.map((item) => Number(item[column.property]))
        if (!values.every((value) => isNaN(value))) {
          const num = values
            .reduce((prev, curr) => {
              const value = Number(curr)
              if (!isNaN(value)) {
                return prev + curr
              }
              return prev
            }, 0)
            .toFixed(4)
          sums[index] = parseFloat(num)
        } else {
          sums[index] = '-'
        }
      })
      return sums
    },
    /**
     * 获取表格数据
     */
    async getTableData() {
      if (!this.params.providerId) {
        return
      }
      this.tableLoading = true
      try {
        const res = await ApiAnalyes.getServiceStationCyclePerformanceStatisticsList({
          ...this.params,
          beginTime: this.params.beginTime,
          endTime: this.params.endTime
        })
        this.tableData = res.result
        this.total = res.total
        this.$nextTick(() => {
          this.$refs.table.doLayout()
        })
      } catch (e) {
        this.total = 0
        this.tableData = []
      }
      this.tableLoading = false
    },
    /**
     * 点击上一页下一页或者时间选择修改
     */
    onClickFilter(time) {
      if (Array.isArray(time) && time.length) {
        console.log(time, 'time')
        this.params.beginTime = time[0]
        this.params.endTime = time[1]
      }
      this.getTableData()
    },
    /**
     * 点击登记
     */
    onClickRegistration() {
      this.isShowDialog = true
    },
    /**
     * 点击导出
     * @param type
     * @returns {Promise<void>}
     */
    async onExport() {
      if (this.exportLoading) {
        return
      }
      this.exportLoading = true
      setTimeout(() => {
        this.exportLoading = false
      }, 500)
      const url = `/api/drsp_elf/performance/stat/cycle/provider/stat/export`
      const str = `服务站绩效管理.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.params,
        beginTime: dayjs(this.params.beginTime),
        endTime: dayjs(this.params.endTime)
      })
    },
    /**
     * 点击进入详情页面
     * @param row
     */
    reloadPage(row) {
      const { providerId, providerName } = row
      this.$router.push(
        `/analyse/performancesta?providerId=${providerId}&providerName=${providerName}&back=/cyclePerformance/serviceStationPerformance&beginTime=${this.params.beginTime}&endTime=${this.params.endTime}`
      )
    },
    /**
     * 返回上一页
     */
    goBack() {
      this.$router.go(-1)
    }
  }
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding: 0;
  overflow: hidden;
  display: flex;
}
.page-content {
  position: relative;
  flex: 1;
  padding: 20px 20px 0 20px;
  box-sizing: border-box;
  height: calc(100vh - 58px);
  overflow-y: auto;
}

.search-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  position: relative;
  .back_btn {
    display: flex;
  }
  .search-btn {
    margin-right: 20px;
  }
  .export {
    position: absolute;
    right: 0;
  }
}
</style>
<style scoped lang="scss">
.service-station-performance {
  .not-issued,
  .issued {
    border-radius: 12px;
    background-color: #6bb4e3;
    color: #fff;
    width: 60px;
    height: 28px;
    display: flex;
    justify-content: center;
    align-items: center;
    position: absolute;
    top: 11px;
    left: 36px;
  }
  .issued {
    background-color: #3acb75;
  }
}
</style>
