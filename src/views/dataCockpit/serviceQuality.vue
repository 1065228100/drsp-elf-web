<template>
  <div class="app-container main-page monitor-process-page contentSetting" v-loading="loading">
    <!-- 网点机构 -->
    <!-- <OrgTree
      class="treeBox"
      ref="orgTree"
      @selectOrg="selectOrg"
      @onCollapse="changeCollapse"
      placeholder="请输入机构名称查询"
    /> -->
    <list-with-tenant
      class="treeBox"
      placeholder="请输入机构名称查询"
      ref="orgTree"
      @selectOrg="selectOrg"
      @onCollapse="changeCollapse"
    />
    <!-- 网点机构 -->
    <!-- 右侧 -->
    <div class="page-content">
      <!-- 标题 -->
      <title-line title="服务质量统计概览" />
      <!-- 标题 -->
      <!-- 时间选择 -->
      <time-picker :showWeek="false" @reset="reset" @search="search" :isSHowSwitch="false" />
      <!-- 时间选择 -->

      <!-- 验收指数统计 -->
      <evaluation-pie-chart :parentParams="queryParams" ref="EvaluationPieChart" />
      <!-- 验收指数统计 -->
      <!-- rate -->
      <div class="flex_aic_jcsb">
        <!-- 验收指数 -->
        <rate-level :rateList="rateList" />
        <!-- 验收指数 -->

        <!-- 验收关键词 -->
        <rate-key-words ref="rateKeyWords" :wordCloudData="wordCloudData" />
        <!-- 验收关键词 -->
      </div>
      <!-- rate -->
      <!-- 平均分 -->
      <div class="flex_aic_jcsb">
        <average :title="`服务商平均${item.name}`" v-for="(item, index) in rateList" :optionsList="item" :key="index" />
        <!-- <average title="服务商平均服务态度" :optionsList="optionsList" /> -->
        <!-- <average title="服务商平均服务质量" :optionsList="optionsList" /> -->
      </div>
      <!-- 平均分 -->
    </div>
    <!-- 右侧 -->
  </div>
</template>

<script>
import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import TitleLine from './components/titleLine.vue'
import TimePicker from './components/TimePicker.vue'
import EvaluationPieChart from './components/EvaluationPieChart.vue'
import RateLevel from './components/RateLevel.vue'
import RateKeyWords from './components/RateKeyWords.vue'
import Average from './components/Average.vue'
import dataCockpit from '@/apis/dataCockpit'
import ListWithTenant from './components/listWithTenant'
export default {
  name: 'serviceQuality',
  components: {
    OrgTree,
    TitleLine,
    TimePicker,
    EvaluationPieChart,
    RateLevel,
    RateKeyWords,
    Average,
    ListWithTenant
  },
  props: {},
  data() {
    return {
      orderType: '', // 工单类型
      chooseType: 3,
      optionsList: [
        { name: '服务商名称名称服务商名称名称服务商名称名称', value: 1.5 },
        { name: '服务商名称名称', value: 0.6 },
        { name: '服务商名称名称', value: 1.6 },
        { name: '服务商名称名称', value: 1.2 },
        { name: '服务商名称名称', value: 1.2 }
      ],
      queryParams: {}, // 查询参数
      wordCloudData: [], // 词云
      loading: false,
      rateList: []
    }
  },
  computed: {},
  watch: {
    queryParams: {
      deep: true,
      handler(newVal) {
        if (!Array.isArray(newVal.tenantIds)) return
        this.qualityEvaluateKeyword()
        this.qualityEvaluateExponent()
      }
    }
  },
  created() {},
  methods: {
    // 机构函数
    async selectOrg(e) {
      console.log('selectOrg')
      this.$set(this.queryParams, 'tenantIds', e.providerTenantId === '' ? [] : [e.providerTenantId])
    },
    search(chooseParams) {
      // chooseType: 1 本周 2 本月 3 本季度 4 本年

      const { planTime, queryTimeType } = chooseParams
      // console.log(this.xAxisDataList)
      const dataParams = {
        startTime: planTime[0],
        endTime: planTime[1],
        queryTimeType
      }
      this.queryParams = { ...this.queryParams, ...dataParams }
    },
    // 工单切换
    selectChange() {
      console.log(this.orderType)
    },
    // 查看更多
    openDialog() {
      console.log('查看更多')
    },

    // 趋势图改变
    changeTrend(orderType) {
      console.log(orderType)
    },
    changeCollapse() {
      console.log('changeCollapse')
      this.$nextTick(() => {
        setTimeout(() => {
          this.$refs.rateKeyWords.chart.resize() // rateKeyWords   echarts重新绘制
          this.$refs.EvaluationPieChart.initChart()
        }, 200)
      })
    },
    // 重置
    reset() {
      this.$set(this.queryParams, 'tenantIds', '')
      // this.$refs.orgTree.treeData = [...this.$refs.orgTree.treeData]
      // this.$refs.orgTree.treeSelect(this.$refs.orgTree.treeData[0])
      // this.$refs.orgTree.orgId = null
      this.$refs.orgTree.getOrgAllChildrenTree()
    },
    // 验收关键词qualityEvaluateKeywordAPI
    async qualityEvaluateKeyword() {
      try {
        this.loading = true
        const res = await dataCockpit.qualityEvaluateKeywordAPI(this.queryParams)
        console.log('验收关键词', res)
        this.wordCloudData = res.map((element) => ({
          name: element.name,
          value: element.quantity
        }))
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 服务质量验收指数统计 qualityEvaluateExponentAPI
    async qualityEvaluateExponent() {
      try {
        this.loading = true
        const res = await dataCockpit.qualityEvaluateExponentAPI(this.queryParams)
        console.log('服务质量验收指数统计', res)
        res.forEach((element) => {
          //  保留一位小数，截断
          element.avgExponent = Math.trunc(element.avgExponent * 10) / 10
        })
        res.forEach((element) => {
          //  保留一位小数，截断
          element.providerEvaluationStats.forEach((element) => {
            element.avgExponent = Math.trunc(element.avgExponent * 10) / 10
          })
        })
        this.rateList = res
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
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
.ranking_branches {
  width: 442px;
  height: 333px;
  background: #f7f9fc;
  border-radius: 4px;
  border: 1px solid #f0f2f5;
  padding: 20px;
  .ranking_branches_choose_title {
    display: flex;
    align-items: center;
    position: relative;
    .more_dialog {
      position: absolute;
      right: 0;
      cursor: pointer;
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 14px;
      color: #207df5;
      line-height: 20px;
      text-align: left;
      font-style: normal;
    }
  }
  .title {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: #222222;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    position: relative;
    margin-right: 12px;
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
  .el-divider--horizontal {
    margin: 9px 0;
  }
}
.flex_aic_jcsb {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
}
</style>
