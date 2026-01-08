<template>
  <div class="app-container main-page monitor-process-page contentSetting">
    <OrgTree
      class="treeBox"
      ref="orgTree"
      @selectOrg="selectOrg"
      @onCollapse="changeCollapse"
      placeholder="请输入机构名称查询"
    />
    <div class="page-content">
      <performance-title-line :title="title" @parameChange="parameChange" @onReset="onReset" />
      <el-divider></el-divider>
      <div class="search-box">
        <div class="back_btn">
          <el-button v-show="$route.query.userName" class="search-btn" size="mini" type="primary" @click="goBack"
            >返回</el-button
          >
          <el-input
            size="small"
            :placeholder="placeholder"
            v-model="filterText"
            suffix-icon="el-icon-search"
            clearable
            maxlength="20"
          />
          <el-button style="margin-left: 10px" size="mini" type="primary" @click="parameChange(params)">查询</el-button>
          <el-button class="reset-btn" size="mini" @click="onReset(params)">重置</el-button>
        </div>
        <!-- 导出和包含下级 -->
        <div class="export">
          <el-button class="search-btn" size="mini" type="primary" v-hasPermission="'export'" @click="onExport"
            >导出</el-button
          >
          <span style="padding-right: 10px" v-if="!$route.query.userName">包含下级</span>
          <el-switch v-model="includeChildAll" v-if="!$route.query.userName" />
        </div>
        <!-- 导出和包含下级 -->
      </div>
      <!-- 工程师绩效-->
      <el-table
        border
        :data="list"
        style="width: 100%"
        v-loading="tableLoading"
        v-if="!$route.query.userName"
        key="performance"
      >
        <el-table-column prop="rankNo" label="排名"> </el-table-column>
        <el-table-column prop="providerName" label="服务站" :show-overflow-tooltip="true" min-width="150">
        </el-table-column>
        <el-table-column prop="engineerName" label="姓名" min-width="120">
          <template slot-scope="{ row }">
            <span v-if="row.engineerName === '统计合计'">{{ row.engineerName }}</span>
            <el-button v-else type="text" style="color: #317dff" @click="reloadPage(row)">
              {{ row.engineerName }}
            </el-button>
            <!-- <p v-else style="color: #252b3a">{{ scope.row.providerName }}</p> -->
          </template>
        </el-table-column>
        <el-table-column prop="performanceSum" label="工单绩效总值" min-width="140"> </el-table-column>
        <el-table-column prop="engineerPerformanceSum" label="工程师绩效值" min-width="140"> </el-table-column>
        <!-- <el-table-column prop="providerPerformanceSum" label="服务站绩效值" min-width="140"> </el-table-column> -->
        <el-table-column prop="repairPerformanceSum" label="维修单绩效值" min-width="140"> </el-table-column>
        <el-table-column prop="inspectPerformanceSum" label="巡检单绩效值" min-width="140"> </el-table-column>
        <el-table-column prop="projectPerformanceSum" label="工程单绩效值" min-width="140"> </el-table-column>
        <el-table-column prop="matterPerformanceSum" label="事项单绩效值" min-width="140"> </el-table-column>
        <el-table-column prop="dutyPerformanceSum" label="值守单绩效值" min-width="140"> </el-table-column>
      </el-table>
      <!-- 工程师绩效-->

      <!-- 工程师绩效明细 -->
      <template v-else>
        <el-table border :data="detailList" style="width: 100%" v-loading="tableLoading" key="performanceDetailed">
          <el-table-column
            prop="date"
            :label="`${$route.query.userName}-工单绩效对应表合计${performanceSum}分`"
            align="center"
          >
            <el-table-column prop="rankNo" label="ID"> </el-table-column>
            <el-table-column prop="orderTypeName" :key="dropdownActive" align="center" label="工单类型" width="140">
              <template slot="header">
                <el-dropdown trigger="click" @command="changeDropdown">
                  <p class="headerSlot fc">
                    <span>工单类型</span>
                    <img src="@/assets/imgs/filter.png" alt="" />
                  </p>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="item in dropdownList"
                      :class="{ 'dropdown-item-active': dropdownActive == item.key }"
                      :key="item.key"
                      :command="item.key"
                    >
                      {{ item.title }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
            </el-table-column>
            <el-table-column prop="orderNo" label="工单编号" min-width="180">
              <template slot-scope="{ row }">
                <!-- <el-button type="text" style="color: #317dff" @click="reloadPage(row)">
                {{ row.scoreTotal }}
              </el-button> -->
                <el-button type="text" style="color: #317dff" @click="orderNoDetail(row)">
                  {{ row.orderNo }}
                </el-button>
              </template>
            </el-table-column>
            <el-table-column
              prop="allocationType"
              label="来源"
              min-width="80"
              :key="dropdownSourceActive + 'dropdownSourceActive'"
            >
              <template slot="header">
                <el-dropdown trigger="click" @command="changeSourceDropdown">
                  <p class="headerSlot fc">
                    <span>来源</span>
                    <img src="@/assets/imgs/filter.png" alt="" />
                  </p>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="item in dropdownSourceList"
                      :class="{ 'dropdown-item-active': dropdownSourceActive == item.key }"
                      :key="item.key"
                      :command="item.key"
                    >
                      {{ item.title }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
              <template slot-scope="{ row }">
                {{ row.allocationType == 1 ? '审核' : '修订' }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="时间" min-width="180">
              <template slot-scope="{ row }">
                {{ row.createTime | formatDate }}
              </template>
            </el-table-column>
            <el-table-column prop="performanceSum" label="工单绩效值" min-width="140"> </el-table-column>
            <el-table-column prop="allocationRatio" label="分配占比" min-width="140">
              <template slot-scope="{ row }"> {{ row.allocationRatio }}% </template>
            </el-table-column>
            <el-table-column prop="allocationScore" label="分配绩效值" min-width="140"> </el-table-column>
            <el-table-column prop="engineerPerformanceSum" label="工程师绩效值" min-width="140"> </el-table-column>
            <!-- <el-table-column prop="providerPerformanceSum" label="服务站绩效值" min-width="140"> </el-table-column> -->
            <el-table-column prop="sxNum" label="工程师绩效核发状态" min-width="160">
              <template slot-scope="{ row }">
                <div class="not-issued" v-if="row.settledFlag === false">未核发</div>
                <div class="issued" v-else-if="row.settledFlag === true">已核发</div>
                <div v-else>--</div>
              </template>
            </el-table-column>
          </el-table-column>
        </el-table>
        <!-- page -->
        <pagination
          :total="total"
          :pageNo.sync="pageNo"
          :pageSize.sync="pageSize"
          @pageChange="pageChange"
          padding="20px 20px 0 20px"
        />
      </template>
      <!-- 工程师绩效明细 -->
    </div>
  </div>
</template>

<script>
import OrderMenu from '../components/orderMenu'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import ApiAnalyes from '@/apis/analyes'
import downLoadFile from '@/utils/downLoadFile'

import PerformanceTitleLine from '../components/PerformanceTitleLine.vue'
import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import dayjs from 'dayjs'

export default {
  name: 'engineerPerformance',
  components: {
    Pagination,
    ElfTable,
    OrderMenu,

    PerformanceTitleLine,
    OrgTree
  },
  data() {
    return {
      pickerDate: [],
      list: [],
      tableLoading: false,
      total: 0,
      maintainList: [],
      serviceStationList: [],
      params: {},
      dropdownList: [
        { title: '全部 ', key: null },
        { title: '维修单 ', key: 1 },
        { title: '工程单', key: 2 },
        { title: '巡检单', key: 3 },
        { title: '事项单', key: 4 },
        { title: '值守单', key: 5 }
      ],
      dropdownSourceList: [
        { title: '全部 ', key: null },
        { title: '审核 ', key: 1 },
        { title: '修订', key: 2 }
      ],
      dropdownActive: null,
      dropdownSourceActive: null,

      includeChildAll: true,
      filterText: '',
      providerId: '',
      pageNo: 1,
      pageSize: 10,
      detailList: [],
      performanceSum: 0
    }
  },
  watch: {
    includeChildAll() {
      this.pageNo = 1
      if (!this.$route.query.userName) {
        return this.statOrderEngineerAPI()
      }
      this.statOrderEngineerDetailsAPI()
    }
  },
  mounted() {},
  activated() {
    // if (!this.$route.query.userName) {
    //   this.statOrderEngineerAPI()
    //   return
    // }
    // 联动左侧树
    // this.changeOrgTree()
    // this.statOrderEngineerDetailsAPI()
  },
  filters: {
    formatDate(time) {
      return dayjs(+time).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  computed: {
    // title
    title() {
      const { userName } = this.$route.query
      if (userName) return `${userName}工程师个人明细`
      return '工程师绩效'
    },
    // placeholder
    placeholder() {
      const { userName } = this.$route.query
      if (userName) return `请输入工单号`
      return '请输工程师姓名'
    },
    preUrl() {
      const preUrlMap = {
        development: 'http://localhost:8783',
        testing: 'https://tdrsp-elf.imyxg.com',
        production: 'https://drsp-elf.imyxg.com'
      }
      const nodeEnv = process.env.NODE_ENV
      return preUrlMap[nodeEnv]
    }
  },
  methods: {
    async selectOrg(e) {
      console.log('selectOrg')
      this.filterText = ''
      this.pageNo = 1
      this.providerId = e.id
      if (!this.$route.query.userName) {
        this.statOrderEngineerAPI()
        return
      }
      this.$route.query.providerId = e.id
      this.$route.query.providerName = e.name
      this.statOrderEngineerDetailsAPI()
    },
    async changeCollapse(e) {},

    //3 - 搜索事件
    parameChange(query) {
      this.pageNo = 1
      this.params = { ...query }
      if (!this.$route.query.userName) {
        this.statOrderEngineerAPI()
        return
      }
      this.statOrderEngineerDetailsAPI()
    },
    // 工程师绩效
    async statOrderEngineerAPI() {
      try {
        if (!this.providerId || !this.params.beginTime) {
          return
        }
        this.tableLoading = true
        const params = {
          ...this.params,
          providerId: this.providerId,
          includeChildAll: this.includeChildAll,
          engineerName: this.filterText
        }
        if (!params.beginTime) return
        const res = await ApiAnalyes.statOrderEngineerAPI(params)
        this.list = res
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 绩效明细统计相关接口
    async statOrderEngineerDetailsAPI() {
      try {
        if (!this.providerId || !this.params.beginTime) {
          return
        }
        this.tableLoading = true

        const params = {
          ...this.params,
          providerId: this.providerId, // 服务站id
          // includeChildAll: this.includeChildAll, // 是否包含子级
          orderNo: this.filterText, // 工单号
          pageNo: this.pageNo,
          pageSize: this.pageSize, // 分页
          userId: this.$route.query.userId, // 人id
          orderType: this.dropdownActive, // 工单类型
          source: this.dropdownSourceActive // 工单来源
        }
        const back = this.$route.query.back
        if (back) {
          params.providerId = this.$route.query.providerId
        }
        const { performanceSum, providerPerformanceRankDetails } = await ApiAnalyes.statOrderEngineerDetailsAPI(params)
        this.changeOrgTree()
        this.performanceSum = performanceSum
        this.detailList = providerPerformanceRankDetails.result
        this.total = providerPerformanceRankDetails.total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    //5 - 导出事件
    async onExport() {
      let params = { ...this.params }
      let url = '/api/drsp_elf'
      let name = ''
      if (!this.$route.query.userName) {
        // 工程师绩效
        name = '工程师绩效.xlsx'
        url += '/performance/stat/order/engineer/export'
        params = {
          ...params,
          providerId: this.providerId,
          includeChildAll: this.includeChildAll, // 是否包含子级
          engineerName: this.filterText
        }
      } else {
        // 工程师绩效明细
        name = `${this.$route.query.userName}-工程师绩效明细.xlsx`
        url += '/performance/stat/order/engineer/details/export'
        params = {
          ...params,
          providerId: this.providerId, // 服务站id
          // includeChildAll: this.includeChildAll, // 是否包含子级
          orderNo: this.filterText, // 工单号
          pageNo: 1,
          pageSize: 10000, // 分页
          userId: this.$route.query.userId, // 人id
          orderType: this.dropdownActive, // 工单类型
          source: this.dropdownSourceActive // 工单来源
        }
        const back = this.$route.query.back
        if (back) {
          params.providerId = this.$route.query.providerId
        }
      }
      downLoadFile(url, name, 'POST', { ...params })
    },
    //6 - 切换页面
    reloadPage(row, index) {
      this.filterText = ''
      const { engineerId, engineerName } = row
      this.$router.push(
        `/analyse/engineerPerformance?userId=${engineerId}&userName=${engineerName}&providerId=${row.providerId}`
      )
      this.pageNo = 1
      this.changeOrgTree()
      this.statOrderEngineerDetailsAPI()
    },
    //7 - 员工绩效 切换工单类型
    changeDropdown(index) {
      this.pageNo = 1
      this.dropdownActive = index
      this.$forceUpdate()
      this.statOrderEngineerDetailsAPI()
    },
    changeSourceDropdown(index) {
      this.pageNo = 1
      this.dropdownSourceActive = index
      this.$forceUpdate()
      this.statOrderEngineerDetailsAPI()
    },

    goBack() {
      this.filterText = ''
      this.dropdownActive = null
      this.dropdownSourceActive = null
      const path = this.$route.query.back || `/analyse/engineerPerformance`
      this.$router.push(path)
      this.statOrderEngineerAPI()
    },
    orderNoDetail({ linkInfo }) {
      const query = {
        token: this.$store.state.user.token,
        orgId: this.$store.state.user.orgNumId,
        tenantId: this.$store.state.user.tenantId
      }
      let queryList = []
      for (const key in query) {
        queryList.push(`${key}=${query[key]}`)
      }
      const queryStr = queryList.join('&')
      const src = `${this.preUrl}/middlePage?${queryStr}&${linkInfo}`
      console.log(src)
      window.open(src, '_blank')
    },
    pageChange() {
      this.statOrderEngineerDetailsAPI()
    },
    async onReset(params) {
      this.filterText = ''
      this.parameChange(params)
      // this.params = { ...params }
      // if (!this.$route.query.userName) {
      //   await this.$refs.orgTree.getOrgAllChildrenTree()
      //   return
      // }
      // this.includeChildAll = true
      // this.dropdownActive = null
      // this.dropdownSourceActive = null
      // this.$forceUpdate()
      // this.statOrderEngineerDetailsAPI()
    },
    // 树切换
    changeOrgTree() {
      console.log('changeOrgTree')
      const providerId = this.$route.query.providerId || this.providerId
      this.$refs.orgTree.orgId = providerId
      this.providerId = providerId
      this.$nextTick(() => {
        this.$refs.orgTree.$refs.tree.setCurrentKey(providerId)
      })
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
  padding: 20px;
  box-sizing: border-box;
  height: calc(100vh - 58px);
  overflow-y: auto;
}
.order-page {
  padding: 20px;

  .order-title-line {
    height: 64px;
    padding: 15px 20px;
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #ccc;

    .title {
      height: 34px;
      line-height: 34px;
      font-weight: bold;
      font-size: 16px;
    }
  }

  .tip-alert {
    font-size: 14px;

    i {
      font-size: 14px;
    }

    .alert-link {
      padding: 0;
      margin-left: 20px;
    }
  }
}

.div-title {
  display: flex;

  .ul-select {
    width: 156px;
    height: 28px;
    background: #f3f5f7;
    display: flex;
    align-items: center;
    margin-right: 16px;
  }

  .li-select {
    width: 48px;
    height: 22px;
    line-height: 22px;
    border-radius: 2px;
    text-align: center;
    font-size: 12px;
    margin-left: 6px;
    cursor: pointer;
  }

  .li-active {
    background: #ffffff;
    color: #1664ff;
  }
}

/deep/.el-dropdown-menu__item:focus,
.el-dropdown-menu__item:not(.is-disabled):hover {
  background-color: #dfe9ff;
  color: #165dff;
}

.elBtn {
  padding: 7px 20px;
}

.elf-table-box {
  width: 100%;
  overflow: auto;
}

.el-table--border {
  border-top: none;
  border-bottom: 1px solid #e3e5ed;
}

/deep/ .el-table thead.is-group th.el-table__cell {
  background: #f1f3fb;
  border-bottom: 1px solid #e3e5ed;
  border-right: 1px solid #e3e5ed;
  font-size: 14px;
  font-family: PingFangSC-Medium;
  color: #252b3a !important;
}

/deep/.contentSetting .el-table th .cell,
.contentSettingDialog .el-table th .cell {
  font-size: 14px;
  font-family: PingFangSC-Medium;
  color: #252b3a !important;
}

.fc {
  display: flex;
  align-items: center;
}

.headerSlot {
  font-size: 14px;
  font-family: PingFangSC-Medium;
  color: #252b3a;
  cursor: pointer;
  width: 70px;

  img {
    width: 14px;
    height: 14px;
  }
}

.dropdown-item {
  width: 146px;
  height: 32px;
  background: #fff;
  color: #273849;
}

.dropdown-item-active {
  background-color: #dfe9ff;
  color: #165dff;
}
/******* 2.7.2********/
.data_screening {
  display: flex;
  margin-bottom: 24px;
  .item {
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 20%;
    height: 80px;
    background-color: #f9fffe;
    border: 1px solid #e3e5ed;
    margin-right: 20px;
    h2 {
      font-size: 16px;
    }
  }
  .item_title {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .colorRed {
      color: #ff0000;
    }
    .colorGreen {
      color: #00b050;
    }
  }
  .item_num {
    margin-top: 15px;
    font-size: 20px;
    color: #fbb229;
    font-weight: 700;
  }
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
/deep/.dropdown-item-active {
  background-color: #dfe9ff;
  color: #165dff;
}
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
</style>
