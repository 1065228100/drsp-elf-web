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
      <el-form class="filter-line-form" size="small" style="padding-top: 10px">
        <el-form-item>
          <!-- <el-input placeholder="请输入工单号" suffix-icon="el-icon-search" v-model="listQuery.orderNo"> </el-input> -->
        </el-form-item>
        <el-form-item>
          <!-- <el-button type="primary" @click="onSearch()">查询</el-button>
          <el-button @click="resetList">重置</el-button> -->
          <h3>服务站绩效设定</h3>
        </el-form-item>
      </el-form>
      <!-- <el-button size="small" class="exportBtn" type="primary" @click="resetList">导出</el-button> -->
      <!-- 表格 -->
      <el-table :data="tableData" style="width: 100%" v-loading="tableLoading">
        <el-table-column
          :show-overflow-tooltip="true"
          prop="date"
          label="编号"
          width="100"
          type="index"
          :index="indexMethod"
        ></el-table-column>
        <el-table-column prop="providerName" :show-overflow-tooltip="true" label="服务站点"> </el-table-column>
        <el-table-column prop="address" label="绩效设定">
          <template slot-scope="{ row }">
            <el-button type="text" @click="reloadPage(row)">查看详情</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdateDateTime" label="最后修改时间">
          <template slot-scope="{ row }">
            {{ row.lastUpdateDateTime ? dayjs(+row.lastUpdateDateTime).format('YYYY-MM-DD HH:mm:ss') : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="address" label="操作">
          <template slot-scope="scope">
            <MenuAction :scope="scope" :menu="menuList" @editEventType="reloadPage(scope.row)"> </MenuAction>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        :total="total"
        :pageNo.sync="listQuery.pageNo"
        :pageSize.sync="listQuery.pageSize"
        @pageChange="queryList"
        padding="20px 20px 0 20px"
      />
      <!-- 表格 -->
    </div>
  </div>
</template>

<script>
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/contentSettingStyle'
import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import ApiOrder from '@/apis/order'
import dayjs from 'dayjs'
export default {
  name: 'servicePerformance',
  components: { OrgTree, Pagination, MenuAction },
  props: {},
  data() {
    return {
      listQuery: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableLoading: false,
      tableData: [],
      menuList: [{ label: '绩效设定编辑', elIcon: 'edit', eventName: 'editEventType' }], // 操作菜单
      dayjs
    }
  },
  computed: {},
  watch: {},
  created() {},
  activated() {
    if (!this.providerId) return
    this.performanceProviderListAPI()
  },
  methods: {
    async performanceProviderListAPI() {
      try {
        this.tableLoading = true
        const { result, total } = await ApiOrder.performanceProviderListAPI({
          providerId: this.providerId,
          ...this.listQuery
        })
        this.tableData = result || []
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    async selectOrg(e) {
      this.listQuery.pageNo = 1
      this.providerId = e.id
      this.performanceProviderListAPI()
      console.log('selectOrg')
    },
    changeCollapse() {},
    onSearch() {
      this.listQuery.pageNo = 1
      this.performanceProviderListAPI()
    },
    resetList() {
      this.$refs.orgTree.getOrgAllChildrenTree()
    },
    queryList() {
      this.performanceProviderListAPI()
    },
    reloadPage(row, index) {
      this.$perHistory.push({
        key: this.$pathKeys.ServiceSetting,
        query: { providerId: row.providerId }
      })
    },
    indexMethod(index) {
      return index + this.listQuery.pageNo * this.listQuery.pageSize - this.listQuery.pageSize + 1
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
