<!--  周期发放记录  -->
<template>
  <div class="cycle-record app-container main-page contentSetting">
    <el-form :inline="true" class="flex-start-center">
      <el-form-item>
        <el-date-picker
          size="small"
          v-model="currentTime"
          type="daterange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
        />
      </el-form-item>
      <el-form-item>
        <div>
          <el-button type="primary" size="small" @click="onSearch">查询</el-button>
        </div>
      </el-form-item>
      <el-form-item>
        <el-button size="small" @click="onReset">重置</el-button>
      </el-form-item>
    </el-form>
    <el-divider />

    <div class="page-content">
      <el-table border :data="tableData" style="width: 100%" v-loading="tableLoading" height="calc(100% - 42px)">
        <el-table-column fixed="left" type="index" width="70" label="排名" />
        <el-table-column prop="createTime" align="center" label="操作时间" min-width="200">
          <template slot-scope="{ row }">
            {{ formatTime(row.createTime) }}
          </template>
        </el-table-column>

        <el-table-column align="center" prop="settleType" min-width="130px" label="内容">
          <template slot-scope="{ row }">{{ getType(row.settleType) }}</template>
        </el-table-column>
        <el-table-column align="center" prop="settleCycle" min-width="110px" label="周期" />

        <el-table-column align="center" prop="userName" label="操作用户" min-width="140px" />
        <el-table-column align="center" prop="settleScoreTotal" label="核发绩效值" min-width="140px" />
        <el-table-column align="center" prop="memo" label="备注信息" min-width="140px" />
      </el-table>
      <div class="pagination">
        <Pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="getTableData"
        />
      </div>
    </div>
  </div>
</template>

<script>
import Pagination from '@/components/pagination/contentSettingStyle'
import ApiAnalyes from '@/apis/analyes'
import dayjs from 'dayjs'
export default {
  name: 'cycleRecord',
  components: {
    Pagination
  },
  data() {
    return {
      tableData: [],
      tableLoading: false,
      total: 0,
      currentTime: [], // 当前选择呢的时间
      listQuery: {
        pageNo: 1,
        pageSize: 10
      }
    }
  },
  mounted() {
    this.getTableData()
  },
  methods: {
    /**
     * 获取表格数据
     */
    async getTableData() {
      this.tableLoading = true
      try {
        const beginTime = this.currentTime.length ? dayjs(this.currentTime[0]) : undefined
        const endTime = this.currentTime.length ? dayjs(this.currentTime[1]) : undefined
        const res = await ApiAnalyes.getIssuanceRegistration({
          beginTime,
          endTime,
          ...this.listQuery
        })
        this.tableData = res.result
        this.total = res.total
      } catch (e) {
        this.total = 0
        this.tableData = []
      }
      this.tableLoading = false
    },
    /**
     * 格式化时间
     * @param time
     * @returns {string}
     */
    formatTime(time) {
      if (!time) {
        return
      }
      return dayjs(Number(time)).format('YYYY-MM-DD HH:mm:ss')
    },
    /**
     * 获取结算类型
     */
    getType(type) {
      if (!type || ![1, 2].includes(type)) {
        return
      }
      // 1:服务站 2:工程师
      return type === 1 ? '服务站绩效核发' : '工程师绩效核发'
    },
    /**
     * 点击重置
     */
    onReset() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10
      }
      this.currentTime = []
      this.getTableData()
    },
    /**
     * 点击查询
     */
    onSearch() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10
      }
      this.getTableData()
    }
  }
}
</script>

<style scoped lang="scss">
.cycle-record {
  .page-content {
    padding: 20px 20px 0 20px;
    height: calc(100% - 58px);
  }
  .el-form-item {
    margin-bottom: 10px !important;

    /deep/ .el-form-item__content {
      line-height: 32px !important;
    }
  }

  .el-divider--horizontal {
    margin: 0 !important;
  }
}
</style>
