<!--  工程师绩效管理   -->
<template>
  <div class="engineer-performance app-container main-page monitor-process-page contentSetting">
    <OrgTree class="treeBox" ref="orgTree" @selectOrg="selectOrg" placeholder="请输入机构名称查询" />

    <div class="page-content">
      <cycle-title-line title="工程师周期设定" @change="onClickFilter" />
      <el-divider />

      <div class="search-box">
        <div class="back_btn">
          <el-button v-show="$route.query.providerName" class="search-btn" size="mini" type="info" @click="goBack"
            >返回</el-button
          >
          <el-input
            size="small"
            placeholder="请输工程师姓名"
            v-model="params.userName"
            suffix-icon="el-icon-search"
            clearable
            maxlength="20"
          />
          <el-button style="margin-left: 10px" size="mini" type="primary" @click="onSearch">查询</el-button>
          <el-button class="search-btn" size="mini" @click="onReset">重置</el-button>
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
            size="mini"
            v-hasPermission="'registration'"
            type="primary"
            @click="onClickRegistration"
            >工程师绩效 发放登记</el-button
          >
          <span style="padding-right: 10px">包含下级</span>
          <el-switch v-model="params.includeChildAll" @change="getTableData" />
        </div>
      </div>
      <!-- 工程师绩效-->
      <el-table border :data="tableData" style="width: 100%" v-loading="tableLoading">
        <el-table-column fixed="left" type="index" width="70" label="排名" />
        <el-table-column
          prop="providerName"
          align="center"
          label="服务站"
          min-width="200"
          fixed="left"
          :show-overflow-tooltip="true"
        />

        <el-table-column label="姓名" align="center">
          <template slot-scope="{ row }">
            <el-button type="text" style="color: #317dff; width: 100%" @click="reloadPage(row)">
              {{ row.userName }}
            </el-button>
          </template>
        </el-table-column>

        <el-table-column align="center" prop="roleNames" min-width="130px" label="角色">
          <template slot-scope="{ row }">
            <div>{{ getRole(row.roleNames) }}</div>
          </template>
        </el-table-column>
        <el-table-column align="center" prop="scoreTotal" min-width="130px" label="工单绩效总值" />
        <el-table-column align="center" prop="engineerScoreTotal" min-width="110px" label="工程师绩效值" />
        <!-- <el-table-column align="center" prop="providerScoreTotal" min-width="110px" label="服务站绩效值" /> -->

        <el-table-column align="center" prop="settledFlag" label="工程师绩效状态" min-width="140px">
          <template slot-scope="{ row }">
            <div class="not-issued" v-if="row.settledFlag === false">未核发</div>
            <div class="issued" v-else-if="row.settledFlag === true">已核发</div>
            <div v-else>--</div>
          </template>
        </el-table-column>
      </el-table>

      <!-- <div class="pagination">
        <Pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="getTableData"
        />
      </div> -->
    </div>
    <RegistrationDialog
      v-if="isShowDialog"
      :is-show.sync="isShowDialog"
      title="工程师绩效  发放登记"
      :time="params.endTime"
      :type="2"
      @confirm="getTableData"
    />
  </div>
</template>

<script>
import OrderMenu from '../components/orderMenu'
import Pagination from '@/components/pagination/contentSettingStyle'
import ApiAnalyes from '@/apis/analyes'
import downLoadFile from '@/utils/downLoadFile'
import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import CycleTitleLine from './components/CycleTitleLine.vue'
import RegistrationDialog from './components/RegistrationDialog.vue'
import dayjs from 'dayjs'
export default {
  name: 'engineerPerformance',
  components: {
    Pagination,
    OrderMenu,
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
        includeChildAll: true,
        userName: ''
      },
      listQuery: {
        pageNo: 1,
        pageSize: 10
      },
      exportLoading: false,
      isShowDialog: false, // 是否显示登记弹框
      isNoData: false // 是否获取到后台设置的日期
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
     * 获取表格数据
     * @returns {Promise<void>}
     */
    async getTableData() {
      if (!this.params.providerId) {
        return
      }
      this.tableLoading = true
      try {
        const res = await ApiAnalyes.getEngineerCycleSettingList({
          ...this.params,
          beginTime: this.params.beginTime,
          endTime: this.params.endTime,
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
     * 点击上一页下一页或者时间选择修改
     */
    onClickFilter(time) {
      if (Array.isArray(time) && time.length) {
        this.params.beginTime = time[0]
        this.params.endTime = time[1]
        this.listQuery = {
          pageNo: 1,
          pageSize: 10
        }
      }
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
    },
    /**
     * 点击重置
     */
    onReset() {
      this.params.userName = ''
      this.listQuery = {
        pageNo: 1,
        pageSize: 10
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
     */
    async onExport() {
      if (this.exportLoading) {
        return
      }
      this.exportLoading = true
      setTimeout(() => {
        this.exportLoading = false
      }, 500)
      const url = `/api/drsp_elf/performance/stat/cycle/provider/user/stat/export`
      const str = `工程师周期设定.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.params,
        beginTime: dayjs(this.params.beginTime),
        endTime: dayjs(this.params.endTime)
      })
    },
    /**
     * 获取角色
     * @param roles
     */
    getRole(roles) {
      if (!roles) {
        return '--'
      }
      if (Array.isArray(roles)) {
        return roles.join('、')
      }
    },
    /**
     * 点击进入详情页面
     * @param row
     */
    reloadPage(row) {
      const { userId, userName, providerId } = row
      this.$router.push(
        `/analyse/engineerPerformance?userId=${userId}&userName=${userName}&back=/cyclePerformance/engineerCycle&beginTime=${this.params.beginTime}&endTime=${this.params.endTime}&providerId=${providerId}&`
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
.engineer-performance {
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
