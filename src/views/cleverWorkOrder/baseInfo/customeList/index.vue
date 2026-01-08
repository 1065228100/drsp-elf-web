<template>
  <div class="app-container main-page service-station-page contentSetting">
    <PageTitle :title="`全部客户`">
      <el-button
        size="small"
        type="primary"
        @click="addCustume"
        v-hasPermission="'addCustomer'"
      >添加客户</el-button>
      <el-button size="small" type="primary" @click="exportData" v-hasPermission="'export'">导出客户</el-button>
    </PageTitle>
    <div class="page-content">
      <div class="filter-line-container">
        <el-form class="filter-line-form" size="small">
          <el-form-item>
            <el-input
              style="width: 180px"
              v-model="searchInfo.name"
              placeholder="请输入客户名称"
              clearable
            />
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="searchInfo.industryTypeCode"
              style="width: 180px"
              clearable
              placeholder="请选择客户类型"
              popper-class="contentSettingPopper"
            >
              <el-option
                v-for="item in customerTypeList"
                :key="item.enumValue"
                :label="item.enumName"
                :value="item.enumValue"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="searchInfo.tenant"
              style="width: 180px"
              clearable
              placeholder="请选择是否本系统租户"
              popper-class="contentSettingPopper"
            >
              <el-option
                v-for="item in isSystemTenant"
                :key="item.key"
                :label="item.name"
                :value="item.key"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="search">查询</el-button>
            <el-button  @click="resetData">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="tableContainer">
        <elf-table
          ref="tableData"
          align="left"
          :data="tableData"
          :column-rules="tableTitle"
          bold-head
          :loading="tableLoading"
          settingHeader
        >
          <!-- 位置信息 -->
          <template slot="area" slot-scope="scope">
            <div>{{areaName(scope.row)}}</div>
          </template>
          <!-- 是否本系统租户 -->
          <template slot-scope="scope" slot="tenant">
            <div>{{ isThisSysTenant(scope.row.tenant) }}</div>
          </template>
          <template slot-scope="scope" slot="operations">
            <template>
              <MenuAction
                :scope="scope"
                :menu="menuList"
                @customerInfo="customerInfo(scope.row)"
                @deleteCustomer="deleteCustomer(scope.row)"
              ></MenuAction>
            </template>
          </template>
        </elf-table>
      </div>
      <pagination
        :total="total"
        :pageNo.sync="pageInfo.pageNo"
        :pageSize.sync="pageInfo.pageSize"
        @pageChange="getTableList"
      />
    </div>
    <!-- 新增/编辑客户 -->
    <content-layer
      class="layer"
      ref="addLayer"
      title="添加客户"
      confirmText="确定"
      cancelText="取消"
      @layerConfirm="addLayerConfirm"
      @layerCancel="cancelLayerCancel"
      width="600px"
    >
      <add-edit-from ref="addFrom" :infoType="ADD" @addSuccess="addSuccess"></add-edit-from>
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
import { tableTitle } from './formdes.js'
import ApiServiceProvider from '@/apis/serviceProvider'
import ApiCustomerServiceProvider from '@/apis/customerServiceProvider'
import downLoadFile from '@/utils/downLoadFile'
import { isThisSysAirport } from '@/utils/dataDict.js'
import PageTitle from '@/components/pageTitle'
import MenuAction from '@/components/menuAction'
import ExportDialog from "@/components/exportDialog"
export default {
  data() {
    return {
      list: [],
      total: 0,
      tableLoading: false,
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
      ADD,
      EDIT,
      DETAIL,
      menuList: [
        { label: '客户信息', elIcon: 'user', eventName: 'customerInfo' },
        { label: '删除客户', elIcon: 'delete', eventName: 'deleteCustomer', permission: 'delete' }
      ],
      customerTypeList: [],
      isSystemTenant: [
        {
          name: '是',
          key: true
        },
        {
          name: '否',
          key: false
        }
      ]
    }
  },
  created() {
    this.getCustomerTypeList()
    this.getTableList()
  },
  components: {
    Pagination,
    ElfTable,
    addEditFrom,
    PageTitle,
    MenuAction,
    ExportDialog
  },
  computed: {},
  methods: {
    hasPermission(val) {
      console.log('this.$route.meta.permissions: ', this.$route.meta.permissions)
      return this.$route.meta.permissions.includes(val)
    },
    addCustume() {
      this.$refs.addLayer.layerToggle()
    },
    getCustomerTypeList() {
      ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'industry_type' }).then((res) => {
        this.customerTypeList = res
      })
    },
    customerInfo(data) {
      this.$router.replace(`/baseInfo/customerInfo?id=${data.id}`)
    },
    async deleteCustomer(data) {
      await this.$esConfirm({ content: `确定删除客户【${data.name}】？` })
      ApiCustomerServiceProvider.customerServiceProviderDelete({ id: data.id })
        .then((res) => {
          this.$message({ type: 'success', message: '删除成功!' })
          this.getTableList()
        })
        .catch((err) => {
          this.$message({ type: 'error', message: err.message })
        })
    },
    // 导出服务商
    exportData() {
      let reqData = Object.assign({}, this.searchInfo, this.pageInfo)
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/customer_service_provider/export',
        name: '客户列表.xlsx',
        params: { ...reqData }
      })
    //   let fieldNames = this.$refs.tableData.columnNewRules || [] // 字段名称
    //   fieldNames = fieldNames
    //     .filter((x) => {
    //       return x.prop != 'operations'
    //     })
    //     .map((e) => {
    //       return e.prop
    //     })
    //   let reqData = Object.assign({}, this.searchInfo, this.pageInfo)
    //   reqData.fieldNames = fieldNames
    //   const url = `/api/drsp_elf/customer_service_provider/export`
    //   downLoadFile(url, '客户列表.xlsx', 'POST', reqData)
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
    // 重置参数
    resetData() {
      this.pageInfo.pageNo = 1
      this.searchInfo.name = ''
      this.searchInfo.industryTypeCode = ''
      this.searchInfo.tenant = ''
      this.search();
    },
    // 搜索列表
    search() {
      this.pageInfo.pageNo = 1
      this.getTableList()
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
    async getTableList() {
      this.tableLoading = true
      let reqData = Object.assign({}, this.pageInfo, this.searchInfo)
      await ApiCustomerServiceProvider.customerServiceProviderPage(reqData)
        .then((res) => {
          this.tableLoading = false
          this.tableData = res.result || []
          this.total = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>
<style lang='scss' scoped>
.service-station-page {
  padding: 0;
  overflow: hidden;
  position: relative;
  padding: 20px;
}

.filing-manage-wrap {
  display: flex;
  align-items: flex-start;
  .form-content {
    .el-form-item {
      margin-bottom: 10px;
    }
  }
  .btn-box {
    display: inline-block;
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

.el-icon-close:before {
  font-size: 17px;
}
.el-image-viewer__close {
  font-size: 17px;
}
.contentSetting .filter-line-container .el-form-item--small.el-form-item {
  margin-bottom: 18px;
}

.contentSetting .page-content {
  padding-bottom: 0;
}

.contentSetting .pagination-container {
  padding-bottom: 0;
}
</style>