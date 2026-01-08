<!-- 移交记录列表 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <OrgTree @selectOrg="selectOrg" placeholder="站点名称"></OrgTree>
      <div class="page-content">
        <status-quick-search
          :title="`移交记录列表（${total}）`"
          :provider-merge-status.sync="listQuery.flowStatus"
          :statusList="OrderStatusList"
          :repair-status-filters="OrderStatusList"
          @success="onSearch"
        >
          <template #actions>
            <!-- <el-button size="small" type="primary" @click="handoverRecordDetail">新建申领单</el-button> -->
          </template>
        </status-quick-search>
        <!-- 分割线 -->
        <el-divider></el-divider>
        <!-- 高级筛选新样式 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <FormInput v-model="listQuery.orderNo" placeholder="请输入工单编号" />
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList()">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
          <div class="fec" style="padding-bottom: 10px">
            <span style="padding-right: 10px">包含下级</span>

            <el-switch
              :disabled="tableLoading"
              style="padding-right: 10px"
              v-model="listQuery.includeChildAll"
              @change="onSearch"
            />
          </div>
        </div>
        <!-- 表格 -->
        <el-table :data="list" border style="width: 100%" v-loading="tableLoading">
          <el-table-column prop="orderNo" label="移交单号" width="160">
            <template slot-scope="scope">
              <el-button type="text" @click="handoverRecordDetail(scope.row)">{{
                scope.row.orderNo || '--'
              }}</el-button>
            </template>
          </el-table-column>
          <el-table-column prop="creatorName" label="移交人" min-width="200" />
          <el-table-column prop="providerName" label="所属服务站" min-width="120" :formatter="formatter" />
          <!-- 状态 -->
          <el-table-column label="状态" min-width="100">
            <template slot-scope="scope">
              <FlowTag :status="scope.row.flowStatus" :typeList="flowStatusMap" />
            </template>
          </el-table-column>
          <el-table-column prop="equipmentQuantity" label="货品数量" min-width="150" :formatter="formatter" />
          <el-table-column prop="flowTypeDesc" label="移交类型" min-width="150" :formatter="formatter" />
          <el-table-column prop="warehouseName" label="接受仓库" min-width="150" :formatter="formatter" />
          <el-table-column prop="receiveUserName" label="接受工程师" min-width="150" :formatter="formatter" />
          <el-table-column
            prop="receiveUserProviderName"
            label="接受工程师服务站机构"
            min-width="250"
            :formatter="formatter"
          />
          <el-table-column prop="confirmUserName" label="确认人" min-width="150" :formatter="formatter" />
          <el-table-column prop="modifyTimeDesc" label="更新时间" min-width="200" :formatter="formatter" />

          <!-- 操作 -->
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction :scope="scope" :menu="menuList" @info="handoverRecordDetail(scope.row)" />
            </template>
          </el-table-column>
        </el-table>
        <Pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="onPageChange"
        />
      </div>
    </div>
    <FilterDrawer :visible.sync="isShowMoreSearch" size="600px" @confirm="onSearch" @reset="resetList">
      <el-form style="padding-top: 10px; width: 80%" label-width="140px">
        <el-form-item label="工单编号：">
          <el-input clearable v-model="listQuery.orderNo" placeholder="请输入工单编号"></el-input>
        </el-form-item>

        <el-form-item label="状态：">
          <el-select clearable filterable class="full-width" v-model="listQuery.flowStatus" placeholder="请选择">
            <el-option v-for="item in OrderStatusList" :label="item.label" :value="item.key" :key="item.key" />
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import { equipmentTransferOrderPage } from '@/apis/settlementCenter'
import { flowStatusMap } from '@/utils/enum'
import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'

import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/index'

import downLoadFile from '@/utils/downLoadFile'
import dayjs from 'dayjs'
import { formatter } from '@/utils/util'
import OrgTree from '@/components/orgTree/childTreeIndex.vue'
import StatusQuickSearch from '@/views/order/repair/components/StatusQuickSearch.vue'

export default {
  name: 'handoverRecordList',
  components: {
    StatusQuickSearch,
    AdvancedFilter,
    FilterDrawer,
    FormSelect,
    FormInput,
    MenuAction,
    Pagination,
    OrgTree,
    FlowTag
  },
  props: {},
  data() {
    return {
      flowStatusMap,
      formatter,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        flowStatus: null,
        includeChildAll: true
      },
      total: 0,
      isShowMoreSearch: false,
      tableLoading: false,

      menuList: [
        {
          label: '详情',
          elIcon: 'info',
          eventName: 'info'
        }
      ],
      list: [],

      OrderStatusList: [
        //  流转状态 待确认:READY_CONFIRM 已完成:FINISH 已关单:CLOSE
        {
          label: '全部',
          key: null
        },
        {
          label: '待确认',
          key: 'READY_CONFIRM'
        },

        {
          label: '已完成',
          key: 'FINISH'
        },
        {
          label: '已关单',
          key: 'CLOSE'
        }
      ]
    }
  },
  computed: {},
  watch: {},
  filters: {},
  created() {},
  activated() {
    this.getTableData()
  },
  methods: {
    async selectOrg(org) {
      this.listQuery.providerId = org.id
      this.getTableData()
    },

    // 导出
    handleExport() {
      const url = `/api/drsp_elf/project_contract/contract/export`
      const str = `合同列表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery
      })
    },

    // 合同编号注册
    handoverRecordDetail(row) {
      this.$router.push({
        path: '/materialRequestManage/handoverRecordDetail',
        query: { orderNo: row.orderNo || '' }
      })
    },
    async getTableData() {
      try {
        this.tableLoading = true
        const res = await equipmentTransferOrderPage({ ...this.listQuery })
        this.list = res.result
        this.total = res.total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 分页
    onPageChange() {
      this.getTableData()
    },

    // 导出
    exportData() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/crowdSourcing/order/export',
        name: '合同登记列表.xlsx',
        params: { ...this.listQuery }
      })
    },
    // 重置
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        includeChildAll: true,
        providerId: this.listQuery.providerId || ''
      }
      this.onSearch()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.getTableData()
    },

    //切换显示隐藏
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    }
  }
}
</script>

<style scoped lang="scss">
.myApplications {
  padding: 0;
  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;
  }
}
/* 输入框、下拉、日期统一高度和样式 */
.full-width {
  width: 100%;
}
</style>
