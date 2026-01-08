<!-- 资产盘点记录 -->
<template>
  <div class="app-container main-page order-page contentSetting warehouseList">
    <div style="display: flex">
      <CustomerTree
        v-if="!hiddenSidebar"
        class="treeBox"
        ref="customerTree"
        :showTag="true"
        @selectCustomer="selectCustomer"
        placeholder="网点名称"
      />
      <div class="right">
        <!-- 标题 -->
        <PageTitle :title="`资产盘点记录（${total}）`">
          <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button>
        </PageTitle>
        <!-- 标题 -->
        <div class="flex-space-between">
          <!-- 查询条件 -->
          <!-- <el-form @submit.native.prevent :model="listQuery" ref="queryRef" :inline="true" size="small"> -->
            <!-- 历史记录下拉框 -->
            <!-- <el-form-item label=""> -->
            <el-select size="mini" v-model="listQuery.historyId" clearable placeholder="历史记录" style="width: 220px;">
              <el-option
                v-for="item in historyList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              ></el-option>
            </el-select>
            <!-- </el-form-item> -->
            <!-- 金鼎机构树 -->
            <el-cascader
              v-if="hiddenSidebar"
              size="mini"
              class="mr8"
              ref="cascader"
              v-model="listQuery.customerOrgId"
              @change="selectCustomer"
              :options="orgStations"
              :props="{ checkStrictly: true, label: 'orgName', value: 'orgId', emitPath: false }"
              :style="{ width: '220px', marginLeft: '20px' }"
              placeholder="请选择机构"
              :show-all-levels="false"
            />
            <div class="fec" style="margin: 0 20px;">
              <span style="padding-right: 10px;">包含辖内</span>
              <el-switch v-model="listQuery.includeChildAll" @change="onSearch" />
            </div>
            <!-- <el-form-item> -->
            <el-button size="mini" type="primary" @click="onSearch()">查询</el-button>
            <el-button size="mini" @click="resetList">重置</el-button>
            <!-- </el-form-item>
          </el-form> -->
        </div>
        
        <!-- 表格 -->
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="tableList" align="left">
          <template slot="operations" slot-scope="scope">
            <el-button type="text" size="mini" @click="goDetails(scope.row)">盘点结果</el-button>
          </template>
        </elf-table>
        
        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
      </div>
    </div>
  </div>
</template>

<script>
import PageTitle from '@/components/pageTitle'
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/contentSettingStyle'
import CustomerTree from '@/components/orgTree/customerTree.vue'
import { mapGetters } from 'vuex'
import {
  getTenantKeyInfo,
  getOrgInfoWithCode,
  getInventoryTimeList,
  getInventoryPage
} from '@/apis/assetManagement'
import dataCockpit from '@/apis/dataCockpit'
import Utils from '@/utils'

export default {
  name: 'AssetInventory',
  components: {
    PageTitle,
    ElfTable,
    Pagination,
    CustomerTree
  },
  data() {
    return {
      tableRules: [
        { prop: 'customerOrgName', label: '机构名称', width: '150px' },
        { prop: 'inventoryName', label: '盘点日期', width: '200px'},
        { prop: 'inventoryPerson', label: '盘点人员', width: '150px' },
        { prop: 'totalCount', label: '资产总数', width: '100px' },
        { prop: 'normalCount', label: '正常资产', width: '100px' },
        { prop: 'filledCount', label: '盘盈资产', width: '100px' },
        { prop: 'lossCount', label: '盘亏资产', width: '100px' },
        { label: '操作',
          prop: 'operations',
          width: 120,
          align: 'left',
          fixed: 'right',
          slot: true
        }
      ],
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        includeChildAll: true,
        historyId: '',
        customerOrgId: '',
        // customerOrgCode: '',
        customerTenantId: '' // 金鼎对应的服务商id(金鼎用)
        // tenantId: '' // 
      },
      orgStations: [],
      tableLoading: false,
      tableList: [],
      historyList: [] // 历史记录列表
    }
  },
  async created() {
    // DRSP查询设置
    // if (!this.fromJzyd) {
    //   this.$set(this.listQuery, 'tenantId', this.tenantId)
    // }
    // 金鼎查询设置
    if (this.fromJzyd) {
      const promises = [
        this.getTenantKeyInfo(),
        this.getOrgInfoWithCode()
      ]
      await Promise.all(promises)
      this.getHistoryList()
      this.queryList()
    }
    
  },
  computed: {
    ...mapGetters(['orgCode', 'orgNumId', 'hiddenSidebar', 'tenantId', 'fromJzyd'])
  },
  methods: {
    // 金鼎获取机构信息
    async getOrgInfoWithCode() {
      const { orgId } = await getOrgInfoWithCode({ orgCode: this.orgCode })
      if (!orgId) {return this.$message.error('当前租户未关联')}
      const result = await dataCockpit.employeeOrgTreeAPI({
        parentOrgId: orgId
      })
      this.orgStations = result ? [result] : []
      this.$set(this.listQuery, 'customerOrgId', orgId) // 金鼎默认选择中
      // this.$set(this.listQuery, 'customerOrgCode', orgCode) // 金鼎默认选择中
      // this.handleSearch()
    },
    // 金鼎获取租户key信息
    async getTenantKeyInfo() {
      const res = await getTenantKeyInfo({ key: 'default_relation_tenant_id' })
      this.listQuery.customerTenantId = res
    },
    goDetails(row) {
      this.$perHistory.push({
        key: this.$pathKeys.AssetInventoryDetail,
        query: {
          inventoryId: row.inventoryId,
          inventoryName: row.inventoryName,
          customerOrgId: this.listQuery.customerOrgId, // 客户所属机构ID
          customerTenantId: this.listQuery.customerTenantId, // 金鼎对应的服务商id(金鼎用)
          customerOrgName: row.customerOrgName
        }
      })
    },
    // 获取历史记录列表
    async getHistoryList() {
      try {
        let reqData = {
          customerOrgId: this.listQuery.customerOrgId || ''
        }
        if (this.fromJzyd) {
          // reqData.customerOrgCode = this.listQuery.customerOrgCode || ''
          reqData.customerTenantId = this.tenantId || '' // 客户租户ID
          reqData.tenantId = this.listQuery.customerTenantId || '' //服务商租户ID
        } else {
          reqData.tenantId = this.tenantId || '' // 服务商租户ID
        }
        const res = await getInventoryTimeList(reqData) 
        let list = res || []
        this.historyList = list.map(item => ({
          id: item.inventoryDate,
          name: `${item.inventoryName}`
        }))
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    // 选择客户
    async selectCustomer(e) {
      console.log('selectCustomer', e)
      if (e && e.id) {
        this.listQuery.customerOrgId = e.id
      }
      // this.listQuery.customerOrgCode = e.code
      this.getHistoryList()
      this.onSearch()
    },

    // 查询列表
    async queryList() {
      try {
        let reqData = {
          pageNo: this.listQuery.pageNo,
          pageSize: this.listQuery.pageSize,
          inventoryDate: this.listQuery.historyId,
          customerOrgId: this.listQuery.customerOrgId || '',
          includeChildAll: this.listQuery.includeChildAll || false
        }
        if (this.fromJzyd) {
          reqData.customerTenantId = this.tenantId || '' // 客户租户ID
          reqData.tenantId = this.listQuery.customerTenantId || '' //服务商租户ID 
        } else {
          reqData.tenantId = this.tenantId || '' //服务商租户ID
        }
        this.tableLoading = true
        const res = await getInventoryPage(reqData)
        this.tableList = res && res.result || []
        this.total = res && res.total || 0
        this.tableLoading = false
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.tableLoading = false
      }
    },

    // 重置列表
    resetList() {
      this.listQuery.pageNo = 1
      this.listQuery.pageSize = 10
      this.listQuery.historyId = ''
      this.listQuery.includeChildAll = true
      this.onSearch()
    },

    // 搜索
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },

    // 导出
    handleExport() {
      this.$message.info('导出功能暂未实现')
    },

    // 查看盘点结果
    handleDetails(row) {
      this.$message.info(`查看${row.orgName}盘点结果功能暂未实现`)
    }
  }
}
</script>

<style scoped lang="less">
.warehouseList {
  padding: 0;
  .right {
    flex: 1;
    padding: 16px;
    box-sizing: border-box;
    overflow-y: auto;
    white-space: nowrap;
  }
}
.flex-space-between {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  margin-bottom: 16px;
  margin-top: 6px;
}
</style>