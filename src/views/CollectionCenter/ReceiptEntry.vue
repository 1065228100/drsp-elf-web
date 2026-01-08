<!--
 * @Author: JPF
 * @Date: 2024-11-18 08:51:36
 * @LastEditors: JPF 
 * @LastEditTime: 2024-11-18 10:41:15
 * @Description: 结算中心-发票到款登记
-->
<template>
  <div class="app-container main-page monitor-template-page contentSetting ReceiptEntry">
    <div style="display: flex">
      <!-- 左侧树 -->
      <org-tree class="treeBox" ref="customerTree" @selectCustomer="selectCustomer" placeholder="请输入机构名称查询" />
      <!-- 左侧树 -->
      <div class="right">
        <el-form size="mini" :inline="true" :model="listQuery" class="form-inline">
          <el-form-item label="">
            <el-date-picker
              clearable
              style="width: 210px"
              v-model="listQuery.date"
              type="daterange"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd"
            />
          </el-form-item>
          <el-form-item label="">
            <el-input clearable v-model="listQuery.invoiceNumber" placeholder="请输入发票号码"></el-input>
          </el-form-item>
          <el-form-item label="">
            <el-input clearable v-model="listQuery.invoiceHeader" placeholder="请输入发票抬头"></el-input>
          </el-form-item>

          <el-form-item label="">
            <el-select clearable v-model="listQuery.invoiceStatus" placeholder="请选择状态">
              <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"> </el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="">
            <el-input clearable v-model="listQuery.receiptNo" placeholder="请输入收款单号"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSearch">查询</el-button>
            <el-button @click="onReset">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="fec" style="padding-bottom: 10px">
          <span style="padding-right: 10px">包含下级</span>
          <el-switch style="padding-right: 10px" v-model="listQuery.includeChildAll" @change="onSearch" />
        </div>
        <!-- 表格 -->
        <el-table v-loading="loading" :data="tableData" style="width: 100%">
          <el-table-column type="index" label="序号" width="100" show-overflow-tooltip />
          <el-table-column prop="invoiceDate" label="开票日期" width="180" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.invoiceDate | dateFormat }}
            </template>
          </el-table-column>
          <el-table-column prop="invoiceNumber" label="发票号码" width="180" show-overflow-tooltip />
          <el-table-column prop="invoiceHeader" label="发票抬头" width="180" show-overflow-tooltip />
          <el-table-column prop="taxRate" label="税率" width="180" show-overflow-tooltip>
            <template slot-scope="scope"> {{ scope.row.taxRate }}% </template>
          </el-table-column>
          <el-table-column prop="amount" label="金额" width="180" show-overflow-tooltip>
            <template slot-scope="scope">
              <span class="amountColor">{{ scope.row.amount || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="180" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.status | statusFilter }}
            </template>
          </el-table-column>
          <el-table-column prop="receiptDate" label="到款日期" width="180" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.receiptDate | dateFormat }}
            </template>
          </el-table-column>
          <el-table-column prop="providerName" label="服务站" width="180" show-overflow-tooltip />
          <el-table-column prop="customerName" label="客户商" width="180" show-overflow-tooltip />
          <el-table-column prop="receiptNo" label="客户商对应收款单" width="180" show-overflow-tooltip />
          <el-table-column fixed="right" label="操作" width="100" show-overflow-tooltip>
            <template slot-scope="{ row }">
              <el-button
                v-hasPermission="'registerPayment'"
                :disabled="row.status === 1"
                type="text"
                size="small"
                @click="openDialog(row)"
                >登记到款
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- 表格 -->
        <!-- 分页 -->
        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
        <!-- 分页 -->
      </div>
    </div>
    <!-- 到款登记弹窗 -->
    <payment-registration-dialog ref="paymentRegistrationDialog" :dialogVisible.sync="dialogVisible" />
    <!-- 到款登记弹窗 -->
  </div>
</template>

<script>
import Pagination from '@/components/pagination/contentSettingStyle'
import PaymentRegistrationDialog from '@/views/CostCenter/components/paymentRegistrationDialog.vue'

import OrgTree from '@/views/dataCockpit/components/OrgTree.vue'
import ProviderSelect from '@/components/providerSelect/index'
import { settlementReceiptInvoicesPage } from '@/apis/settlementCenter'
import dayjs from 'dayjs'
export default {
  name: 'ReceiptEntry',
  components: { ProviderSelect, OrgTree, Pagination, PaymentRegistrationDialog },
  props: {},
  data() {
    return {
      listQuery: {
        includeChildAll: true,
        pageNo: 1,
        pageSize: 10
      },
      providerId: '', // 机构id
      total: 0,
      isShowMoreSearch: false,
      tableData: [],
      loading: false,
      options: [
        {
          value: 0,
          label: '待付款'
        },
        {
          value: 1,
          label: '已付款'
        }
      ],
      dialogVisible: false
    }
  },
  computed: {},
  watch: {},
  filters: {
    dateFormat(value) {
      return value ? dayjs(+value).format('YYYY-MM-DD') : '--'
    },
    statusFilter(value) {
      switch (+value) {
        case 0:
          return '待付款'
        case 1:
          return '已付款'
      }
    }
  },
  created() {},
  methods: {
    openDialog(row) {
      console.log(row)
      this.dialogVisible = true
      this.$refs.paymentRegistrationDialog.formData = row
    },
    async queryList() {
      try {
        this.loading = true
        const params = {
          ...this.listQuery,
          invoiceStartDate: (this.listQuery.date && this.listQuery.date.at(0)) || '',
          invoiceEndDate: (this.listQuery.date && this.listQuery.date.at(-1)) || '',
          providerId: this.providerId
        }
        const { result, total } = await settlementReceiptInvoicesPage(params)
        this.tableData = result || []
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 选择服务站点
    selectCustomer(e) {
      console.log(e)
      this.providerId = e.orgId
      this.onSearch()
    },
    // 重置
    onReset() {
      this.listQuery = {
        includeChildAll: true,
        pageNo: 1,
        pageSize: 10
      }
      this.queryList()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    }
  }
}
</script>

<style scoped lang="less">
.ReceiptEntry {
  padding: 0;
}
.right {
  flex: 1;
  padding: 20px;
  box-sizing: border-box;
  padding: 20px;
  overflow-y: auto;
}
.amountColor {
  color: #ff6600;
}
</style>
