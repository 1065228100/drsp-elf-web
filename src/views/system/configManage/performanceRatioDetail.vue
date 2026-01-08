<template>
  <div class="performanceRatioDetail">
    <BackToLastPage class="backToLastPage" ref="backToLastPage" title="服务站绩效占比设定详情" :lastPageUrl="backUrl" />
    <div class="pageContent">
      <h2>服务站点：{{ providerName }}</h2>

      <!-- 表格 -->
      <el-table :data="tableData" style="width: 100%" v-loading="tableLoading">
        <el-table-column prop="createTime" label="操作时间">
          <template slot-scope="{ row }">
            {{ row.createTime ? dayjs(+row.createTime).format('YYYY-MM-DD HH:mm:ss') : '--' }}
          </template>
        </el-table-column>
        <el-table-column align="center" prop="name" label="占比" width="180">
          <template slot="header">
            <div>占比</div>
            (工程师 | 服务站)
          </template>
          <template slot-scope="{ row }"> {{ row.engineerFactor }}% | {{ row.providerFactor }}% </template>
        </el-table-column>
        <el-table-column prop="executeStartTime" label="执行开始时间">
          <template slot-scope="{ row }">
            {{ row.executeStartTime ? dayjs(+row.executeStartTime).format('YYYY-MM-DD HH:mm:ss') : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="executeEndTime" label="执行结束时间">
          <template slot-scope="{ row }">
            {{ row.executeEndTime ? dayjs(+row.executeEndTime).format('YYYY-MM-DD HH:mm:ss') : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="creatorName" label="操作用户"> </el-table-column>
        <el-table-column prop="memo" label="备注信息" width="400" :show-overflow-tooltip="true"> </el-table-column>
      </el-table>
      <!-- 表格 -->
    </div>
  </div>
</template>

<script>
import ApiOrder from '@/apis/order'
import BackToLastPage from '@/components/backToLastPage/index'
import dayjs from 'dayjs'
export default {
  name: 'performanceRatioDetail',
  components: { BackToLastPage },
  props: {},
  data() {
    return {
      orderType: '1',
      edit: false,
      tableData: [],
      tableLoading: false,
      dayjs
    }
  },
  computed: {
    backUrl() {
      return this.$route.query.back || '/configManage/PerformanceRatio'
    },
    providerId() {
      return this.$route.query.providerId
    },
    cycle() {
      return this.$route.query.cycle
    },
    providerName() {
      return this.$route.query.providerName || 'XXX'
    }
  },
  watch: {},
  created() {
    console.log(this.providerId)
    this.performanceProviderAllocationAPI()
  },
  methods: {
    // performanceProviderAllocationAPI
    async performanceProviderAllocationAPI() {
      console.log(1)
      try {
        this.tableLoading = true
        const res = await ApiOrder.performanceProviderAllocationRecordAPI({
          providerId: this.providerId,
          cycle: this.cycle
        })
        this.tableData = res || []
        // this.listQuery.total = total
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    }
  }
}
</script>
<style scoped lang="scss">
.backToLastPage {
  // position: fixed;
  // width: 100%;
}
.performanceRatioDetail {
  background: transparent !important;

  .pageContent {
    margin: 20px 20px 10px 20px;
    // margin: 20px;
    padding: 20px;
    background-color: #fff;
    height: calc(100vh - 56px - 30px);
    overflow-y: auto;
  }
  h2 {
    margin-bottom: 20px;
  }
  .btn {
    position: absolute;
    right: 20px;
    top: 20px;
  }
}
</style>
