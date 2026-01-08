<!--
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-09-03 09:17:04
 * @LastEditors: JPF 1065228100@qq.com
 * @LastEditTime: 2024-09-03 09:52:41
 * @FilePath: \elf-saas-service-web\src\views\system\configManage\servicePerformance.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <!-- <div @click="$router.push('/configManage/ServiceSetting')">servicePerformance</div> -->
  <div class="app-container main-page monitor-process-page contentSetting">
    <OrgTree
      class="treeBox"
      ref="orgTree"
      @selectOrg="selectOrg"
      @onCollapse="changeCollapse"
      placeholder="请输入机构名称查询"
    />
    <div class="page-content">
      <PageTitle :title="title">
        <div class="timeCycle">
          <el-button
            v-if="!providerName"
            style="margin-right: 10px"
            size="mini"
            type="primary"
            @click="performanceProviderAllocationInitAPI"
            >初始化</el-button
          >
          <span v-if="!providerName"> 周期选择 </span>
          <el-date-picker
            v-if="!providerName"
            value-format="yyyy-MM"
            class="date-picker"
            v-model="cycleName"
            size="mini"
            type="month"
            :clearable="false"
            placeholder="选择月"
            format="yyyy 年 MM 月"
            @change="changeCycleTime"
          >
          </el-date-picker>
          <span style="padding-right: 10px" v-if="!providerName">包含下级</span>
          <el-switch v-model="includeChildAll" v-if="!providerName" />
        </div>
      </PageTitle>
      <el-button v-if="providerName" style="margin-bottom: 10px" type="primary" size="mini" @click="goBack"
        >返回</el-button
      >
      <!-- 服务站绩效占比清单表格 -->
      <el-table
        v-if="!providerName"
        key="performanceRatio"
        :data="tableData"
        style="width: 100%"
        v-loading="tableLoading"
      >
        <el-table-column
          type="index"
          :index="indexMethod"
          width="100"
          label="编号"
          :show-overflow-tooltip="true"
        ></el-table-column>
        <el-table-column prop="providerName" :show-overflow-tooltip="true" label="服务站点">
          <template slot-scope="{ row }">
            <el-button type="text" @click="reloadPage(row)"> {{ row.providerName }}</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="engineerFactor" align="center" label="工程师绩效占比">
          <template slot-scope="{ row }"> {{ row.engineerFactor }}% </template>
        </el-table-column>
        <el-table-column prop="providerFactor" align="center" label="服务站绩效占比">
          <template slot-scope="{ row }"> {{ row.providerFactor }}% </template>
        </el-table-column>
        <el-table-column prop="providerFactor" align="center" label="设定操作记录">
          <template slot-scope="{ row }">
            <el-button type="text" @click="goChangeDetial(row)"> 设定操作记录</el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <MenuAction
              :scope="scope"
              :menu="menuList"
              @delEventType="reloadPage(scope.row)"
              @editEventType="edit(scope.row)"
            >
            </MenuAction>
          </template>
        </el-table-column>
      </el-table>
      <!-- 服务商绩效占比详情 -->
      <el-table
        v-else
        :data="tableDataDetial"
        key="performanceRatioDetail"
        style="width: 100%"
        v-loading="tableLoading"
      >
        <el-table-column prop="executeCycle" label="年月" :show-overflow-tooltip="true"> </el-table-column>

        <el-table-column prop="engineerFactor" align="center" label="工程师绩效占比">
          <template slot-scope="{ row }"> {{ row.engineerFactor }}% </template>
        </el-table-column>
        <el-table-column prop="providerFactor" align="center" label="服务站绩效占比">
          <template slot-scope="{ row }"> {{ row.providerFactor }}% </template>
        </el-table-column>
      </el-table>
      <pagination
        :total="listQuery.total"
        :pageNo.sync="listQuery.pageNo"
        :pageSize.sync="listQuery.pageSize"
        @pageChange="queryList"
        padding="20px 20px 0 20px"
      />
      <!-- 表格 -->
    </div>
    <proportion-dialog v-if="dialogVisible" @close="close" :formObj="dialogObj" :dialogVisible="dialogVisible" />
  </div>
</template>

<script>
import ApiOrder from '@/apis/order'
import PageTitle from '@/components/pageTitle'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/contentSettingStyle'
import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import ProportionDialog from './component/ProportionDialog.vue'

import dayjs from 'dayjs'
export default {
  name: 'performanceRatio',
  components: { OrgTree, Pagination, MenuAction, PageTitle, ProportionDialog },
  props: {},
  data() {
    return {
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0
      },
      includeChildAll: true,
      tableData: [],
      tableDataDetial: [],
      tableLoading: false,

      menuList: [
        { label: '编辑', elIcon: 'edit', eventName: 'editEventType' },
        { label: '详情', elIcon: 'document', eventName: 'delEventType' }
      ], // 操作菜单
      dialogVisible: false,
      dialogObj: {},
      dayjs,
      cycleName: dayjs(+new Date()).format('YYYY-MM'),
      providerId: ''
    }
  },
  computed: {
    providerName() {
      return this.$route.query.providerName
    },

    title() {
      if (this.providerName) return `${this.providerName}绩效占比详情`
      return '服务站绩效占比清单'
    }
  },
  watch: {
    includeChildAll() {
      this.listQuery.pageNo = 1

      if (!this.providerName) {
        return this.performanceProviderAllocationListAPI()
      }
      this.performanceProviderAllocationAPI()
    }
  },
  created() {},
  activated() {
    // if (!this.providerId) return
    // if (!this.providerName) {
    //   return this.performanceProviderAllocationListAPI()
    // }
    // this.performanceProviderAllocationAPI()
  },
  methods: {
    goBack() {
      this.listQuery.pageNo = 1
      this.$router.push('/configManage/PerformanceRatio')
      this.performanceProviderAllocationListAPI()
    },
    // 服务站绩效占比清单

    async performanceProviderAllocationListAPI() {
      try {
        this.tableLoading = true
        const { result, total } = await ApiOrder.performanceProviderAllocationListAPI({
          providerId: this.providerId,
          ...this.listQuery,
          includeChildAll: this.includeChildAll,
          cycleName: this.cycleName
        })
        this.tableData = result || []

        this.listQuery.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    //绩效占比设定-初始化
    async performanceProviderAllocationInitAPI() {
      try {
        await ApiOrder.performanceProviderAllocationInitAPI()
        this.performanceProviderAllocationListAPI()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async selectOrg(e) {
      this.listQuery.pageNo = 1
      if (!this.providerName) {
        this.providerId = e.id
        return this.performanceProviderAllocationListAPI()
      }

      if (this.$route.path === '/configManage/PerformanceRatio') {
        this.$router.push(`/configManage/PerformanceRatio?providerId=${e.id}&providerName=${e.name}`)
        this.performanceProviderAllocationAPI()
      }
    },
    changeCollapse() {},

    queryList() {
      if (!this.providerName) {
        return this.performanceProviderAllocationListAPI()
      }
      this.performanceProviderAllocationAPI()
    },
    // 切换周期
    changeCycleTime() {
      this.listQuery.pageNo = 1
      this.performanceProviderAllocationListAPI()
    },
    reloadPage(row, index) {
      this.listQuery.pageNo = 1
      this.$router.push(`/configManage/PerformanceRatio?providerId=${row.providerId}&providerName=${row.providerName}`)
      this.performanceProviderAllocationAPI()
    },
    goChangeDetial(row) {
      this.$router.push(
        `/configManage/PerformanceRatioDetail?providerId=${row.providerId}&providerName=${row.providerName}&cycle=${row.executeCycle}`
      )
      // this.$perHistory.push({
      //   key: this.$pathKeys.performanceRatioDetail,
      //   query: { providerId: row.providerId, providerName: row.providerName }
      // })
    },
    close() {
      this.dialogVisible = false
      this.performanceProviderAllocationListAPI()
    },
    edit(row) {
      if (row.settledFlag) return this.$message.error('已结算，无法编辑')
      this.dialogVisible = true
      this.dialogObj = { ...row }
    },
    indexMethod(index) {
      return index + this.listQuery.pageNo * this.listQuery.pageSize - this.listQuery.pageSize + 1
    },
    // 租户绩效占比详情
    async performanceProviderAllocationAPI() {
      try {
        this.tableLoading = true
        const { result, total } = await ApiOrder.performanceProviderAllocationAPI({
          ...this.listQuery,
          providerId: this.$route.query.providerId
        })
        this.listQuery.total = total
        this.tableDataDetial = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    }
  }
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding: 0;
  overflow: hidden;
  display: flex;

  .centered-tabs {
    width: 257px;
    /* 可以根据需要调整容器宽度 */
    display: flex;
    justify-content: center;
    padding: 16px;
  }
  .timeCycle {
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    .date-picker {
      margin: 0 20px;
    }
  }
  .custom-tabs {
    width: 257px;

    /* 设置整个 el-tabs 宽度 */
    /deep/ .el-tabs__nav {
      display: flex;
      justify-content: center;
    }

    /deep/ .el-tabs__item {
      flex: 1;
      text-align: center;
      width: auto;
      /* 确保 el-tab 的宽度随内容自适应 */
      min-width: 100px;
      /* 设定最小宽度，避免过小 */
    }

    /deep/ .el-tabs__header {
      padding: 0 16px;
    }
  }

  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;
    .exportBtn {
      position: absolute;
      right: 20px;
      top: 30px;
    }
    .title-line {
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ddd;

      .title {
        font-size: 17px;
        font-weight: bold;
      }
    }
  }
}
</style>
