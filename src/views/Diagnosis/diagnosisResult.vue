<template>
  <div class="app-container main-page contentSetting">
    <div style="display: flex">
      <OrgCustomerTree @selectOrg="selectOrg" @selectCustomer="selectCustomer"></OrgCustomerTree>
      <div class="page-content" :class="{ 'page-content-noResponseNum': noResponseNum <= 0 }">
        <div class="page-title-bg">
          <PageTitle :title="`排查结果（${listQuery.total}）`"> </PageTitle>
          <el-button type="primary" size="mini" @click="handleImport">导入</el-button>
        </div>

        <div class="table-box filter-line-form">
          <div class="filter-line-container">
            <el-form class="filter-line-form" size="small">
              <OrderTimePicker
                v-model="listQuery.timeRange"
                :isReadyConfirm="true"
                marginTop="0"
                :options="filterTimes"
                @success="changeTime"
              />
              <FormInput v-model="listQuery.orderNo" placeholder="请输入工单号"></FormInput>
              <FormInput v-model="listQuery.keyword" placeholder="搜索设备名称或标签ID..."></FormInput>
              <FormSelect v-model="listQuery.productId" :options="productList" placeholder="请选择设备类型" />
              <el-form-item>
                <span style="padding-right: 10px">包含辖内</span>
                <el-switch :disabled="tableLoading" v-model="listQuery.includeChildAll" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="onSearch()">查询</el-button>
                <el-button @click="resetList">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
          <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="dataList" align="left">
            <template slot="createTime" slot-scope="{ row }">
              {{ getCreateTime(row) }}
            </template>
            <template slot="operation" slot-scope="{ row }">
              <el-button type="text" size="mini" @click="onDetailItem(row)">查看详情</el-button>
            </template>
          </elf-table>
          <pagination
            :total="listQuery.total"
            :pageNo.sync="listQuery.pageNo"
            :pageSize.sync="listQuery.pageSize"
            @pageChange="queryList"
            padding="20px 20px 0 20px"
          />
        </div>
      </div>
    </div>
    <!-- 导出弹窗 -->
    <ExportDialog ref="exportDialog"></ExportDialog>
    <upload-product-dialog :showdownBtn="false" :fake="true" @success="onSearch" :visible.sync="showDialog" />
  </div>
</template>

<script>
import OrderTimePicker from '@/components/OrderTimePicker'
import PageTitle from '@/components/pageTitle'
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { OrderStatus, OrderDueStatusList } from '@/config/enums'
import OrderTag from '@/views/Diagnosis/components/orderTag.vue'
import UploadProductDialog from '@/views/system/productList/components/UploadProductDialog.vue'

import { FormSelect, FormInput } from '@/components/form'
import { diagnosisDeviceTableRules, diagnosisFilterTimes, diagnosisTaskStatusMap } from './js/formdes.js'
import ExportDialog from '@/views/order/components/exportDialog.vue'
import ApiDevice from '@/apis/device.js'
import ApiDiagnosis from '@/apis/diagnosis.js'
import dayjs from 'dayjs'

export default {
  name: 'diagnosisResult',
  components: {
    OrgCustomerTree,
    PageTitle,
    OrderTag,
    Pagination,
    ElfTable,
    FormSelect,
    FormInput,
    ExportDialog,
    OrderTimePicker,
    UploadProductDialog
  },
  data() {
    return {
      noResponseNum: 0,
      filterTimes: diagnosisFilterTimes,
      productList: [],
      OrderStatus,
      OrderDueStatusList,
      dataList: [],
      tableRules: diagnosisDeviceTableRules,
      tableLoading: false,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        keyword: '',
        beginTime: '',
        endTime: '',
        productId: '',
        includeChildAll: true,
        operationType: 'INSPECT'
      },
      diagnosisTaskStatusMap,
      showDialog: false
    }
  },
  activated() {
    this.listQuery.providerId && this.queryList()
  },
  created() {
    this.getProductList()
  },
  methods: {
    handleImport() {
      this.showDialog = true
    },
    getCreateTime(obj) {
      let createTime = `${obj.createTime || ''}`
      if (createTime.length == 0) {
        return '--'
      }
      return dayjs(createTime * 1).format('YYYY-MM-DD HH:mm:ss')
    },

    getProductList() {
      ApiDevice.productList({})
        .then((res) => {
          let list = res || []
          let productList = []
          list.forEach((element) => {
            element.label = element.productName
            element.key = element.productId
            productList.push(element)
          })
          this.productList = productList
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    // 时间选择组件
    changeTime(e) {
      this.listQuery = { ...this.listQuery, ...e }
      this.onSearch()
    },
    //1.1进场请求 - 机构切换事件
    async selectOrg(e) {
      this.listQuery.customerId = ''
      this.listQuery.providerId = e.id
      this.listQuery.queryFrameworkType = 1
      this.onSearch()
    },
    //1.1进场请求 - 网点切换事件
    async selectCustomer(e) {
      this.listQuery.customerId = e.id
      this.listQuery.providerId = ''
      this.listQuery.queryFrameworkType = 2
      this.onSearch()
    },

    onSearch() {
      this.listQuery.pageNo = 1
      this.showDialog = false
      this.queryList()
    },

    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        keyword: '',
        queryFrameworkType: this.listQuery.queryFrameworkType,
        providerId: this.listQuery.providerId,
        customerId: this.listQuery.customerId,
        beginTime: '',
        endTime: '',
        includeChildAll: true,
        operationType: 'INSPECT'
      }
      this.queryList()
    },

    queryList() {
      this.tableLoading = true
      ApiDiagnosis.equipmentDevicePage(this.listQuery)
        .then((res) => {
          this.tableLoading = false
          const resObj = res || {}
          this.dataList = resObj.result || []
          this.listQuery.total = resObj.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
      // this.tableLoading = true
    },

    //2.2按钮事件 - 点击新建工单
    tapNewOrder() {
      this.$perHistory.push({ key: this.$pathKeys.DiagnosisOrderCreate })
    },
    onDetailItem(obj) {
      this.$perHistory.push({
        key: this.$pathKeys.StockLedgerDetail,
        query: {
          deviceId: obj.deviceId,
          back: '/diagnosisResult'
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.app-container {
  padding: 0;
  overflow: hidden;

  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 110px);
    overflow-y: auto;
    .page-title-bg {
      display: flex;
      flex-direction: row;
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
