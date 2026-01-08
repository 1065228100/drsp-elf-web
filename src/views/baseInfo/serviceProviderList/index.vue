<template>
  <div class="service-provider-wrap main-page contentSetting">
    <PageTitle :title="`全部服务商(${total})`">
      <el-button size="small" type="primary" v-hasPermission="'createServiceProvider'"
        @click="addFilingPerson">添加服务商</el-button>
      <el-button size="small" type="primary" v-hasPermission="'exportServiceProvider'"
        @click="exportData">导出服务商</el-button>
    </PageTitle>
    <div class="table-wrap">
      <!-- <div class="title-con"></div> -->
      <form-content class="es-common-search-form-content" ref="formContent" :formTitle="infoFormTitle"
        :formData="searchInfo" formLabelWidth="80px">
        <el-button @click="search" size="small" type="primary" class="linear-btn">查询</el-button>
        <el-button size="small" @click="reset">重置</el-button>
      </form-content>
      <elf-table ref="tableData" align="left" :data="tableData" :column-rules="tableTitle" bold-head
        :loading="tableLoading" settingHeader>
        <!-- 位置信息 -->
        <template slot="area" slot-scope="scope">
          <div>{{ areaName(scope.row) }}</div>
        </template>
        <!-- 是否本系统租户 -->
        <template slot-scope="scope" slot="tenant">
          <div>{{ isThisSysTenant(scope.row.tenant) }}</div>
        </template>
        <template slot-scope="scope" slot="operations">
          <template>
            <MenuAction :scope="scope" :menu="menuList" @filingApply="filingApply(scope.row)"
              @deleteServiceProvider="deleteServiceProvider(scope.row)" @distributeOrg="distributeOrg(scope.row)">
            </MenuAction>
          </template>
        </template>
      </elf-table>
      <page @pageChange="pageChange" @pageSizeChange="pageSizeChange" :currentPage="pageInfo.pageNo"
        :pageSize="pageInfo.pageSize" :totalSize="total" :pageSizes="[10, 20, 30, 40, 50, 100]"></page>
    </div>
    <!-- 新增/编辑服务商 -->
    <content-layer class="es-common-form-layer-content" ref="addLayer" title="添加服务商" confirmText="确定" cancelText="取消"
      @layerConfirm="addLayerConfirm" @layerCancel="cancelLayerCancel">
      <add-edit-from ref="addFrom" :infoType="ADD" @addSuccess="addSuccess"></add-edit-from>
    </content-layer>
    <!-- 分配机构 -->
    <content-layer class="es-common-form-layer-content" ref="orgLayer" title="分配机构" confirmText="确定" cancelText="取消"
      @layerConfirm="orgLayerConfirm" @layerCancel="orgLayerCancel">
      <distributeOrg ref="orgDistribute" :info="curDistributeOrg" @success="distributeOrgSuccess"></distributeOrg>
    </content-layer>
    <!-- 导出弹窗 -->
    <ExportDialog ref="exportDialog"></ExportDialog>
  </div>
</template> 

<script>
import { ADD, EDIT, DETAIL } from '@/utils/dataDict.js'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/contentSettingStyle'
import elTree from '@/components/orgTree'
import addEditFrom from './addEdit'
import { searchTitle, tableTitle } from './formdes.js'
import ApiServiceProvider from '@/apis/serviceProvider'
import downLoadFile from '@/utils/downLoadFile'
import { isThisSysAirport } from '@/utils/dataDict.js'
import distributeOrg from './distributeOrg'
import PageTitle from '@/components/pageTitle'
import MenuAction from '@/components/menuAction'
import ExportDialog from "@/components/exportDialog"


export default {
  data() {
    return {
      list: [],
      total: 0,
      tableLoading: false,
      infoFormTitle: searchTitle,
      curDistributeOrg: '', //当前正在分配的服务商
      searchInfo: {
        name: '',
        industryTypeCode: '',
        tenant: ''
      },
      pageInfo: {
        pageNo: 1, // 当前页数
        pageSize: 10, // 每页数量
        total: 0 // 总页数
      },
      tableTitle,
      tableData: [],
      showViewer: false,
      showImgList: [],
      menuList: [
        { label: '服务商信息', elIcon: 'user', eventName: 'filingApply', permission: 'serviceProviderInfo' },
        {
          label: '删除服务商',
          elIcon: 'delete',
          eventName: 'deleteServiceProvider',
          permission: 'deleteServiceProvider'
        },
        { label: '分配机构', elIcon: 'user', eventName: 'distributeOrg', permission: 'distributeOrg' }
      ],
      ADD,
      EDIT,
      DETAIL
    }
  },

  created() {
    this.getTableList()
    this.getDictionaryValueList()
  },
  // OrderDueTag, OrderProgress, OrderTag, OrderMenu
  components: {
    Pagination,
    ElfTable,
    addEditFrom,
    distributeOrg,
    PageTitle,
    MenuAction,
    ExportDialog,
  },

  computed: {},

  methods: {
    exportData() {
      let reqData = Object.assign({}, this.searchInfo, this.pageInfo)
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/external_service_provider/export',
        name: '服务商列表.xlsx',
        params: { ...reqData }
      })
    },
    // 批量设置成功
    batchApprovalSuccess() {
      this.$refs.addLayer.layerToggle()
      this.getTableList()
    },
    // 分配机构
    distributeOrg(data) {
      this.curDistributeOrg = data
      this.$refs.orgLayer.layerToggle()
    },
    // 分配机构确认
    orgLayerConfirm() {
      this.$refs.orgDistribute.layerConfirm()
    },
    // 分配机构成功
    distributeOrgSuccess() {
      this.$refs.orgLayer.layerToggle()
      this.getTableList()
    },
    // 分配机构取消
    orgLayerCancel() {
      this.$refs.orgLayer.layerToggle()
    },
    // 删除服务商
    async deleteServiceProvider(data) {
      await this.$esConfirm({ content: `确定删除服务商【${data.name}】？` })
      ApiServiceProvider.externalServiceProviderDelete({ id: data.id })
        .then((res) => {
          this.$message({ type: 'success', message: '删除成功!' })
          this.getTableList()
        })
        .catch((err) => {
          this.$message({ type: 'error', message: err.errMsg || '删除失败！' })
        })
    },
    addSuccess() {
      this.getTableList()
      this.$refs.addLayer.layerToggle()
    },
    addLayerConfirm() {
      this.$refs.addFrom.layerConfirm()
    },
    cancelLayerCancel() {
      this.$refs.addLayer.layerToggle()
    },
    // 备案审核
    filingApply(data) {
      // this.currentApply = data
      // this.$refs.checkLayer.layerToggle()
      this.$router.push({
        path: '/baseInfo/serviceProviderDetail',
        query: {
          id: data.id
        }
      })
    },
    // 添加备案人员
    addFilingPerson() {
      this.$refs.addLayer.layerToggle()
    },
    // 重置参数
    reset() {
      this.pageInfo.pageNo = 1
      this.searchInfo.name = ''
      this.searchInfo.industryTypeCode = ''
      this.searchInfo.tenant = ''
      this.getTableList()
    },
    // 搜索列表
    search() {
      this.pageInfo.pageNo = 1
      this.getTableList()
    },
    async getTableList() {
      this.tableLoading = true
      let reqData = Object.assign({}, this.pageInfo, this.searchInfo)
      await ApiServiceProvider.externalServiceProviderPage(reqData)
        .then((res) => {
          this.tableLoading = false
          this.tableData = res.result || []
          this.total = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    areaName(data) {
      let province = (data && data.province && data.province.areaName) || ''
      let county = (data && data.county && data.county.areaName) || ''
      let city = (data && data.city && data.city.areaName) || ''
      return `${province}-${county}-${city}`
    },
    // 是否本系统租户
    isThisSysTenant(data) {
      if (this.$isEmpty(data)) return '--'
      return data ? '是' : '否'
    },
    // 获取企业类型+行业类型字典
    async getDictionaryValueList() {
      const _enterpriseList = await ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'enterprise_type' })
      const _industryTypeList = await ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'industry_type' })
      const enterpriseList = _enterpriseList.map((e) => ({ label: e.enumName, data: e.enumValue }))
      const industryTypeList = _industryTypeList.map((e) => ({ label: e.enumName, data: e.enumValue }))
      this.$formDesDyn(this.infoFormTitle, 'enterpriseTypeCode', enterpriseList)
      this.$formDesDyn(this.infoFormTitle, 'industryTypeCode', industryTypeList)
    },
    // 分页——当前页数变换
    pageChange(page) {
      this.pageInfo.pageNo = page
      this.getTableList()
    },
    pageSizeChange(page) {
      this.pageInfo.pageNo = 1
      this.pageInfo.pageSize = page
      this.getTableList()
    },
  }
}
</script>
<style lang='scss' scoped>
.filing-manage-wrap {
  display: flex;
  align-items: flex-start;

  .form-content {
    .el-form-item {
      margin-bottom: 10px;
    }
  }

  .btn-box {
    display: flex;
    align-items: center;
  }

  .org-tree-wrap {
    // flex: 1;
    // width: 257px;
    // min-width: 300px;
    margin-right: 10px;
  }

  .table-wrap {
    flex: 1;
    min-width: 0px;
    width: calc(100% - 257px);
  }
}
</style>
<style>
.el-icon-close:before {
  font-size: 17px;
}

.el-image-viewer__close {
  font-size: 17px;
}

.el-tooltip__popper.is-dark {
  max-width: 500px;
}
</style>