<template>
  <div class="app-container main-page monitor-process-page contentSetting" v-loading="loading">
    <!-- 网点机构 -->
    <CustomerTree
      v-if="!hiddenSidebar"
      class="treeBox"
      ref="customerTree"
      :showTag="true"
      @selectCustomer="selectCustomer"
      @onCollapse="changeCollapse"
      placeholder="网点名称"
    />
    <!-- 网点机构 -->
    
    <!-- 右侧 -->
    <div :class="['page-content', fromJzyd ? 'jzyd-page-content' : '']">
      <!-- 数据概览卡片 -->
      <data-overview class="data-overview" :dataOverviewList="dataOverviewList" />
      
      <!-- 搜索筛选区域 -->
      <div class="filter-container">
        <!-- 添加标题 -->
        <p class="title">资产列表</p>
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
          :style="{ width: '220px' }"
          placeholder="请选择机构"
          :show-all-levels="false"
        />
        <!-- 设备型号 -->
        <el-input
          class="mr8"
          clearable
          :style="{ width: '220px' }"
          size="mini"
          v-model="listQuery.key"
          placeholder="搜索资产名称、编号或类别"
        />
        <!-- 设备类型 -->
        <el-select class="mr8" clearable size="mini" v-model="listQuery.deviceType" placeholder="资产类别">
          <el-option
            v-for="item in deviceTypes"
            :key="item.productId"
            :label="item.productName"
            :value="item.productId"
          />
        </el-select>
        <el-select clearable class="mr8" size="mini" v-model="listQuery.status" placeholder="设备状态">
          <el-option
            v-for="(item, index) in statusOptions"
            :key="index"
            :label="item.label"
            :value="item.key"
          />
        </el-select>
        <div class="fc" style="margin: 0 20px;">
            <span style="padding-right: 10px;">包含辖内</span>
            <el-switch v-model="listQuery.includeChildAll" @change="onSearch" />
        </div>
        <el-button type="primary" size="mini" @click="onSearch">查询</el-button>
        <el-button size="mini" @click="handleReset">重置</el-button>
        <el-button type="primary" size="mini" @click="handleImport"  v-hasPermission="'import'" >导入</el-button>
        <el-button type="primary" size="mini" @click="handleExport"  v-hasPermission="'export'" >导出</el-button>
      </div>
      
      <!-- 设备列表 -->
      <div class="device-list-container">
        <div class="device-grid" v-if="deviceList.length > 0">
          <device-card 
            v-for="device in deviceList" 
            :key="device.deviceId" 
            :device="device"
            @view-details="handleViewDetails"
          />
        </div>
        <div v-else class="empty-data">
          <el-empty description="暂无设备数据"></el-empty>
        </div>
        
        <!-- 添加分页组件 -->
        <pagination
          :total="listQuery.total"
          :pageNo.sync="listQuery.pageNum"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="handlePageChange"
          padding="20px 20px 0 20px"
        />
      </div>
    </div>
    
    <!-- 设备详情弹窗 -->
    <device-detail-dialog
      :visible.sync="detailDialogVisible"
      :customerTenantId="listQuery.customerTenantId"
      :device="selectedDevice"
      @close="detailDialogVisible = false"
    />
    
    <!-- 设备导入弹窗 -->
    <upload-device-dialog @success="onSearch" :visible.sync="importDialogVisible" />
  </div>
</template>

<script>
import DataOverview from '@/views/dataCockpit/components/DataOverview.vue'
import { getDeviceStatisticsStatusCount, getOrgInfoWithCode, getTenantKeyInfo, departmentList, getDeviceList } from '@/apis/assetManagement'
import CustomerTree from '@/components/orgTree/customerTree.vue'
import dataCockpit from '@/apis/dataCockpit'
import { mapGetters } from 'vuex'
import DeviceCard from './components/DeviceCard.vue'
import DeviceDetailDialog from './components/DeviceDetailDialog.vue'
import Utils from '@/utils'
import Pagination from '@/components/pagination/contentSettingStyle'
import UploadDeviceDialog from './components/UploadDeviceDialog.vue'
import downLoadFile from '@/utils/downLoadFile'

export default {
  name: 'AssetArchive',
  components: {
    DataOverview,
    CustomerTree,
    DeviceCard,
    DeviceDetailDialog,
    Pagination,
    UploadDeviceDialog
  },
  data() {
    return {
      // 数据概览列表，对应图片中的5个卡片
      dataOverviewList: [
        { name: '设备总数', num: 0, unit: '' },
        { name: '未安装', num: 0, unit: '' },
        { name: '已安装', num: 0, unit: '' },
        { name: '维修中', num: 0, unit: '' },
        { name: '已报废', num: 0, unit: '' }
      ],
      loading: false,
      orgStations: [],
      deviceTypes: [],
      detailDialogVisible: false, // 详情弹窗显示状态
      selectedDevice: {}, // 当前选中的设备
      importDialogVisible: false, // 导入弹窗显示状态
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        total: 0,
        customerTenantId: '', // 金鼎对应的服务商id(金鼎用)
        customerOrgId: '', // 网点机构id
        includeChildAll: true, // 是否包含辖内
        key: '', // 搜索资产名称、编号或类别
        deviceType: '', // 设备类型
        status: '' // 工单状态
      },
      statusOptions: [
        { key: 'INSTALLED', label: '已安装' },
        { key: 'UNINSTALL', label: '未安装' },
        { key: 'REPAIR', label: '维修中' },
        { key: 'SCRAPPED', label: '已报废' }
      ],
      deviceList: [] // 设备列表数据
    }
  },
  computed: {
    ...mapGetters(['hiddenSidebar', 'orgCode', 'tenantId', 'fromJzyd'])
  },
  async created() {
    // 金鼎
    if (this.fromJzyd) {
      const promises = [
        this.getTenantKeyInfo(),
        this.getOrgInfoWithCode()
      ]
      await Promise.all(promises)
      this.getDepartmentList()
      // 获取资产数据
      this.fetchAssetData()
      this.fetchDeviceList()
    }

  },
  methods: {
    // 金鼎获取机构信息
    async getOrgInfoWithCode() {
      try {
        const { orgId } = await getOrgInfoWithCode({ orgCode: this.orgCode })
        if (!orgId) {
          return this.$message.error('当前租户未关联')
        }
        const result = await dataCockpit.employeeOrgTreeAPI({
          parentOrgId: orgId
        })
        this.orgStations = result ? [result] : []
        this.$set(this.listQuery, 'customerOrgId', orgId) // 金鼎默认选择中
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    
    // 金鼎获取租户key信息
    async getTenantKeyInfo() {
      const res = await getTenantKeyInfo({ key: 'default_relation_tenant_id' })
      this.listQuery.customerTenantId = res
    },
    // 选择网点
    async selectCustomer(e) {
      console.log('selectCustomer', e)
      if (e && e.id) {
        this.$set(this.listQuery, 'customerOrgId', e.id)
      }
      this.getDepartmentList()
      this.onSearch()
    },
    
    // 处理折叠事件
    changeCollapse() {},
    
    // 获取产品下拉列表
    async getDepartmentList() {
      try {
        const params = {
          customerQueryFlag: true,
          tenantId: this.fromJzyd ? this.listQuery.customerTenantId : this.tenantId,
          customerId: this.listQuery.customerOrgId
        }
        
        const res = await departmentList(params)
        this.deviceTypes = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    
    // 重置筛选条件
    handleReset() {
      this.listQuery.pageNum = 1
      this.listQuery.pageSize = 10
      this.listQuery.deviceType = ''
      this.listQuery.status = ''
      this.listQuery.key = ''
      this.listQuery.includeChildAll = true
      this.onSearch()
    },
    
    // 获取资产数据的方法
    async fetchAssetData() {
      try {
        this.loading = true
        // 调用仓库统计API，传入查询参数
        const params = {
          includeChildAll: this.listQuery.includeChildAll,
          keyword: this.listQuery.key,
          productId: this.listQuery.deviceType,
          status: this.listQuery.status,
          customerOrgId: this.listQuery.customerOrgId
        }
        
        if (this.fromJzyd) {
          params.customerTenantId = this.tenantId // 客户租户ID
          params.tenantId = this.listQuery.customerTenantId // 服务商租户ID
        } else {
          params.tenantId = this.tenantId // 服务商租户ID
        }
        
        const res = await getDeviceStatisticsStatusCount(params)
        
        // 根据实际API返回数据结构调整
        if (res) {
          // 更新数据概览
          this.dataOverviewList = [
            { name: '设备总数', num: res.totalNum || 0, unit: '' },
            { name: '未安装', num: res.uninstallNum || 0, unit: '' },
            { name: '已安装', num: res.installedNum || 0, unit: '' },
            { name: '维修中', num: res.repairNum || 0, unit: '' },
            { name: '已报废', num: res.scrappedNum || 0, unit: '' }
          ]
        }
      } catch (error) {
        console.error('获取资产数据失败', error)
        // 显示错误提示
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    
    // 获取设备列表数据
    async fetchDeviceList() {
      try {
        const params = {
          pageNo: this.listQuery.pageNum,
          pageSize: this.listQuery.pageSize,
          customerOrgId: this.listQuery.customerOrgId,
          includeChildAll: this.listQuery.includeChildAll,
          productId: this.listQuery.deviceType,
          status: this.listQuery.status,
          keyword: this.listQuery.key
        }
        
        if (this.fromJzyd) {
          params.customerTenantId = this.tenantId // 客户租户ID
          params.tenantId = this.listQuery.customerTenantId // 服务商租户ID
        } else {
          params.tenantId = this.tenantId // 服务商租户ID
        }
        
        const res = await getDeviceList(params)
        
        if (res && res.result) {
          // 处理设备数据，添加二维码链接
          this.deviceList = res.result.map(device => ({
            ...device,
            installationLocation: device.deviceInstallationInfo && device.deviceInstallationInfo.installationLocation, // 安装位置
            operationTypeName: device.lastDeviceOperationLog && device.lastDeviceOperationLog.operationTypeName, // 操作类型
            operator: device.lastDeviceOperationLog && device.lastDeviceOperationLog.operator, // 操作人
            createTime: device.lastDeviceOperationLog && device.lastDeviceOperationLog.createTime && Utils.timeFormat(device.lastDeviceOperationLog.createTime, 'YYYY-MM-DD HH:mm') // 操作时间
          }))
          this.listQuery.total = res.total || 0
        } else {
          this.deviceList = []
          this.listQuery.total = 0
        }
      } catch (error) {
        console.error('获取设备列表失败', error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    
    // 查看设备详情
    handleViewDetails(device) {
      this.selectedDevice = device
      this.detailDialogVisible = true
    },
    
    // 搜索
    onSearch() {
      this.listQuery.pageNum = 1
      this.fetchAssetData()
      this.fetchDeviceList()
    },
    
    // 处理分页变化
    handlePageChange({ pageNo, pageSize }) {
      this.listQuery.pageNum = pageNo
      this.listQuery.pageSize = pageSize
      this.fetchDeviceList()
    },
    
    // 导出
    handleExport() {
      const params = {
        pageNo: this.listQuery.pageNum,
        pageSize: this.listQuery.pageSize,
        customerOrgId: this.listQuery.customerOrgId,
        includeChildAll: this.listQuery.includeChildAll,
        productId: this.listQuery.deviceType,
        status: this.listQuery.status,
        keyword: this.listQuery.key
      }
        
      if (this.fromJzyd) {
        params.customerTenantId = this.tenantId // 客户租户ID
        params.tenantId = this.listQuery.customerTenantId // 服务商租户ID
      } else {
        params.tenantId = this.tenantId // 服务商租户ID
      }
      downLoadFile(`/api/drsp_asset/device/export`, `资产列表.xlsx`, 'POST', {
        ...params
      })
    },
    
    // 导入
    handleImport() {
      this.importDialogVisible = true
    }
  }
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding: 0;
  overflow: hidden;
  display: flex;
  background: transparent;

  .treeBox {
    padding: 16px 0;
    border-right: 1px solid #eceef5;
  }

  .page-content {
    position: relative;
    flex: 1;
    // padding: 24px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;
  }
  .jzyd-page-content {
    background: #f6f8f9;
  }
}

.data-overview {
  background: #ffffff !important;
  padding: 16px !important;
  border-top-left-radius: 0px !important;
  border-bottom-left-radius: 0px !important;
  margin-bottom: 16px ;

  /deep/ .title {
    margin-bottom: 16px !important;
  }
}

.filter-container {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin: 16px 0;
  margin-bottom: 0px;
  background: #ffffff;
  padding: 16px;
  border-radius: 8px;
  border-top-left-radius: 0px;
  border-bottom-left-radius: 0px;
  border-bottom-right-radius: 8px;
  row-gap: 16px;
  
  .mr8 {
    margin-right: 8px;
  }
  
  .title {
    width: 100%;
    height: 32px;
    font-weight: 600;
    font-size: 20px;
    color: rgba(0, 0, 0, 0.85);
    line-height: 32px;
    text-align: left;
    font-style: normal;
    position: relative;
    padding-left: 18px;
    // margin-bottom: 16px;
    letter-spacing: 0.5px;

    &::after {
      position: absolute;
      top: 50%;
      left: 0;
      content: '';
      width: 4px;
      height: 22px;
      background: linear-gradient(to bottom, #317dff, #1890ff);
      transform: translateY(-50%);
      border-radius: 4px;
      box-shadow: 0 2px 6px rgba(49, 125, 255, 0.2);
    }
  }
}

.device-list-container {
  background: #ffffff;
  padding: 16px;
  padding-top: 10px;
  // border-radius: 8px;
  // border-top-left-radius: 0px;
  // border-bottom-left-radius: 0px;

}

.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 20px;
  // margin-top: 16px;
}

.empty-data {
  margin-top: 40px;
  text-align: center;
  padding: 40px 0;
}
</style>
