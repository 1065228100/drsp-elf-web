<!--
 * @Author: JPF 
 * @Date: 2024-11-14 15:55:37
 * @LastEditors: git config user.name 
 * @LastEditTime: 2024-11-25 09:47:43
 * @Description: 收款单详情
-->
<template>
  <div class="receiptManagementDetails" v-loading="loading">
    <BackToLastPage class="backToLastPage" ref="backToLastPage" title="收款单" :lastPageUrl="backUrl" />
    <div class="pageContent">
      <!-- 账单信息 -->
      <div class="receipt">
        <el-row class="orderHeader">
          <el-col :span="16">
            <span class="orderNumber">收款单编号：{{ receipt.receiptNo | filterStr }}</span>
            <receipt-tag class="tagStyle" :status="receipt.statusDesc" />

            <el-button class="linkStyle" size="medium" type="text" @click="$refs.flowInfo.initData()"
              >跟踪流程</el-button
            >
          </el-col>
          <el-col :span="8" class="amountInfo">
            <span class="amount"
              >收款金额：<strong>{{ orderTotalAmount }}</strong> 元</span
            >
          </el-col>
        </el-row>
        <el-divider></el-divider>
        <el-row :gutter="20" class="orderDetails">
          <el-col :span="8" class="alignLabel">
            <label>收款单标题：</label> <span>{{ receipt.receiptTitle | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>客户名称：</label> <span>{{ receipt.customerTenantName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>网点范围：</label> <span>{{ receipt.customerName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>服务站点：</label> <span>{{ receipt.providerName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>创建人：</label> <span>{{ receipt.creatorName | filterStr }}</span>
          </el-col>

          <el-button
            type="primary"
            v-if="[0].includes(receiptStatus)"
            class="editButton"
            size="mini"
            @click="editOrderInfo"
            >编辑</el-button
          >
        </el-row>
        <el-row :gutter="20" class="orderDetails">
          <el-col :span="24" class="alignLabel">
            <label>备注：</label> <span>{{ receipt.memo | filterStr }}</span>
          </el-col>
        </el-row>
      </div>

      <!-- 工单列表及附件 -->
      <div class="workDetails mb20">
        <div class="workHeader collection-center-header">
          <span>工单列表及附件</span>
          <el-button
            type="primary"
            size="mini"
            v-if="!isEditWorkDetails && [0].includes(receiptStatus)"
            @click="editWorkDetails"
            >编辑</el-button
          >
        </div>
        <el-divider></el-divider>
        <div class="workHeader mb12">
          <div class="flex-start">
            <h5>选择工单：</h5>
            <el-button
              v-hasPermission="'addWxOrder'"
              v-if="isEditWorkDetails && this.receipt.receiptType == 'REPAIR_PROJECT'"
              size="mini"
              @click="addOrderFn('1')"
              >+ 维修单
            </el-button>
            <el-button
              v-hasPermission="'addGcOrder'"
              v-if="isEditWorkDetails && this.receipt.receiptType == 'REPAIR_PROJECT'"
              size="mini"
              @click="addOrderFn('2')"
              >+ 工程项目
            </el-button>
            <el-button
              v-hasPermission="'addXjOrder'"
              v-if="isEditWorkDetails && this.receipt.receiptType == 'INSPECT'"
              size="mini"
              @click="addOrderFn('3')"
              >+ 巡检任务
            </el-button>
          </div>

          <div v-if="!isEditWorkDetails && orders.length > 0">
            <el-button size="mini" @click="downloadWorkOrderList">列表导出下载 </el-button>
            <el-button size="mini" @click="downloadSettlementList">清单结算表打包下载 </el-button>
          </div>
        </div>
        <el-table
          :data="orders"
          class="mb20"
          style="width: 100%"
          :header-cell-style="{
            backgroundColor: '#f3f8ff!important'
          }"
        >
          <el-table-column type="index" label="序号" width="80"></el-table-column>
          <el-table-column prop="orderNo" label="工单编号" min-width="200" show-overflow-tooltip></el-table-column>
          <el-table-column prop="amount" label="结算金额(元)" min-width="150" show-overflow-tooltip>
            <template slot-scope="scope">
              <span class="amountColor">
                {{ scope.row.amount || 0 }}
              </span>
            </template>
          </el-table-column>
          <!-- 维修类 -->
          <el-table-column
            prop="customerName"
            v-if="this.receipt.receiptType == 'REPAIR_PROJECT'"
            label="网点名称"
            min-width="150"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column
            prop="orderType"
            v-if="this.receipt.receiptType == 'REPAIR_PROJECT'"
            label="类型"
            min-width="150"
            show-overflow-tooltip
          >
            <template slot-scope="scope">{{ scope.row.orderType | orderTypeFilter }}</template>
          </el-table-column>
          <el-table-column
            prop="sceneName"
            v-if="this.receipt.receiptType == 'REPAIR_PROJECT'"
            label="服务场景"
            min-width="150"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column
            prop="serviceOverview"
            v-if="this.receipt.receiptType == 'REPAIR_PROJECT'"
            label="概要"
            min-width="200"
            show-overflow-tooltip
          ></el-table-column>
          <!-- 巡检类展示 -->
          <el-table-column
            prop="taskName"
            v-if="this.receipt.receiptType == 'INSPECT'"
            label="任务名称"
            min-width="150"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column
            prop="cycle"
            v-if="this.receipt.receiptType == 'INSPECT'"
            label="巡检周期"
            min-width="150"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column
            prop="customerName"
            v-if="this.receipt.receiptType == 'INSPECT'"
            label="合同方"
            min-width="150"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column
            prop="customerName"
            v-if="this.receipt.receiptType == 'INSPECT'"
            label="任务服务起止日期"
            min-width="250"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              {{ formatTime1(scope.row.startTime, scope.row.endTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="providerName" label="服务站" min-width="150" show-overflow-tooltip></el-table-column>
          <el-table-column prop="engineerName" label="工程师" min-width="150" show-overflow-tooltip></el-table-column>
          <el-table-column prop="orderFinishTime" label="完工时间" min-width="200" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.orderFinishTime | formatDateFilter }}
            </template>
          </el-table-column>
          <el-table-column prop="operation" fixed="right" label="操作" min-width="250">
            <template v-slot="scope">
              <el-button type="text" size="mini" @click="delOrder(scope.row, scope.$index)" v-if="isEditWorkDetails"
                >删除</el-button
              >
              <el-divider direction="vertical" v-if="isEditWorkDetails" />
              <el-button type="text" size="mini" @click="goSettlement(scope.row)">结算单</el-button>
              <el-button
                v-if="scope.row.orderNo.includes('WX') || scope.row.orderNo.includes('GCXM')"
                type="text"
                size="mini"
                @click="orderDetails(scope.row)"
                >工单详情</el-button
              >
              <!-- <span v-else>--</span> -->
            </template>
          </el-table-column>
        </el-table>
        <div class="describe amountColor">工单合计金额：{{ orderTotalAmount }}</div>

        <!-- 附件报告 -->
        <div class="workHeader mb12">
          <div class="flex-start">
            <h5>附件报告：</h5>
            <file-upload
              v-if="isEditWorkDetails"
              :file-list.sync="reportFiles"
              @uploadHandle="uploadHandle"
              type="default"
              icon="el-icon-upload2"
            />
          </div>
          <el-button size="mini" @click="downloadAttachmentReports" v-if="!isEditWorkDetails && reportFiles.length > 0"
            >打包下载
          </el-button>
        </div>
        <el-table
          :data="reportFiles"
          style="width: 100%"
          :header-cell-style="{
            backgroundColor: '#f3f8ff!important'
          }"
        >
          <el-table-column type="index" label="序号" width="80"></el-table-column>
          <el-table-column prop="fileName" label="文件名" show-overflow-tooltip min-width="200"></el-table-column>
          <el-table-column prop="size" label="文件大小" min-width="150">
            <template slot-scope="scope">
              {{ scope.row.size | filterFileSize }}
            </template>
          </el-table-column>
          <el-table-column prop="creatorName" label="上传者" min-width="150"></el-table-column>
          <el-table-column prop="createTime" label="上传日期" min-width="200" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.createTime | formatDateFilter }}
            </template>
          </el-table-column>
          <el-table-column prop="operation" fixed="right" label="操作" min-width="200">
            <template v-slot="scope">
              <el-button type="text" size="mini" @click="machineDownloadFile(scope.row.fileName, scope.row.url)"
                >下载</el-button
              >
              <el-divider direction="vertical" v-if="isEditWorkDetails" />
              <el-button type="text" size="mini" @click="delAttachment(scope.$index)" v-if="isEditWorkDetails"
                >删除</el-button
              >
              <el-divider direction="vertical" v-if="scope.row.fileName.includes('pdf')" />
              <el-button
                type="text"
                size="mini"
                v-if="scope.row.fileName.includes('pdf')"
                @click="previewFile(scope.row)"
                >预览</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <!-- 附件报告 -->
      </div>
      <!-- 工单列表及附件 -->

      <!-- 发票选择 -->

      <invoice-info-select
        v-if="isShowInvoiceInfoSelect"
        :orders="orders"
        :advanceInvoice.sync="advanceInvoice"
        :customerTenantId="customerTenantId"
        :disabled="!isEditWorkDetails"
        :orderTotalAmount="orderTotalAmount"
      />
      <!-- 发票选择 -->

      <!-- 发票信息 -->
      <div class="workDetails" v-if="[2, 3, 4].includes(receiptStatus)">
        <div class="workHeader collection-center-header">
          <span>发票凭证信息</span>
        </div>
        <el-divider></el-divider>
        <div class="workHeader mb12">
          <div class="flex-start">
            <h5>发票信息：</h5>

            <invoice-upload
              :receiptId="receiptId"
              v-if="receiptStatus != 4"
              :file-list.sync="invoices"
              @uploadHandle="uploadHandle"
              @success="getOrderDetail"
            />
          </div>
          <el-button size="mini" v-if="invoices.length > 0" @click="batchDownloadInvoices">发票打包下载 </el-button>
        </div>
        <el-table
          :data="invoices"
          class="mb20"
          style="width: 100%"
          :header-cell-style="{
            backgroundColor: '#f3f8ff!important'
          }"
        >
          <el-table-column type="index" label="序号" width="80"></el-table-column>
          <el-table-column prop="invoiceDate" label="开票日期" min-width="150">
            <template slot-scope="scope">
              {{ scope.row.invoiceDate | formatDateFilter2 }}
            </template>
          </el-table-column>
          <el-table-column
            prop="invoiceNumber"
            label="发票号码"
            min-width="250"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column
            prop="invoiceHeader"
            label="发票抬头"
            min-width="200"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column prop="taxRate" label="税率" min-width="150">
            <template slot-scope="scope"> {{ scope.row.taxRate }}% </template>
          </el-table-column>
          <el-table-column prop="amount" label="金额" min-width="150">
            <template slot-scope="scope">
              <span class="amountColor">
                {{ scope.row.amount || 0 }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="收款状态" min-width="150">
            <template slot-scope="scope">
              {{ scope.row.status == '1' ? '已付款' : '未收款' }}
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="fileName" label="发票文件" min-width="250"></el-table-column>
          <el-table-column prop="operation" fixed="right" label="操作" min-width="200">
            <template v-slot="scope">
              <el-button type="text" size="mini" @click="machineDownloadFile(scope.row.fileName, scope.row.url)"
                >下载</el-button
              >
              <el-divider direction="vertical" v-if="receiptStatus != 4" />
              <el-button type="text" size="mini" @click="delInvoice(scope.row)" v-if="receiptStatus != 4"
                >删除</el-button
              >
              <el-divider direction="vertical" v-if="scope.row.fileName.includes('pdf')" />
              <el-button
                type="text"
                size="mini"
                v-if="scope.row.fileName.includes('pdf')"
                @click="previewFile(scope.row)"
                >预览</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <div class="describe amountColor">发票合计金额：{{ invoiceTotalAmount }}</div>

        <!-- 附件报告 -->
        <div class="workHeader mb12">
          <div class="flex-start">
            <h5>其他凭证：</h5>
            <other-file-upload
              :receiptId="receiptId"
              v-if="receiptStatus != 4"
              btnName="上传文件"
              :file-list.sync="otherFiles"
              @uploadHandle="uploadHandle"
              @success="getOrderDetail"
              type="default"
              icon="el-icon-upload2"
            />
          </div>
          <el-button
            size="mini"
            @click="batchDownloadOtherCertificates"
            v-if="!isEditWorkDetails && otherFiles.length > 0"
            >打包下载
          </el-button>
        </div>
        <el-table
          :data="otherFiles"
          style="width: 100%"
          :header-cell-style="{
            backgroundColor: '#f3f8ff!important'
          }"
        >
          <el-table-column type="index" label="序号" width="80"></el-table-column>
          <el-table-column prop="fileName" label="文件名" show-overflow-tooltip min-width="200"></el-table-column>
          <el-table-column prop="size" label="文件大小" width="150">
            <template slot-scope="scope">
              {{ scope.row.size | filterFileSize }}
            </template>
          </el-table-column>
          <el-table-column prop="creatorName" label="上传者" width="150"></el-table-column>
          <el-table-column prop="createTime" label="上传日期" width="200" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.createTime | formatDateFilter }}
            </template>
          </el-table-column>
          <el-table-column prop="operation" fixed="right" label="操作" width="200">
            <template v-slot="scope">
              <el-button type="text" size="mini" @click="machineDownloadFile(scope.row.fileName, scope.row.url)"
                >下载</el-button
              >
              <el-divider direction="vertical" v-if="receiptStatus != 4" />
              <el-button type="text" size="mini" @click="delOtherVouchers(scope.row)" v-if="receiptStatus != 4"
                >删除</el-button
              >
              <el-divider direction="vertical" v-if="scope.row.fileName.includes('pdf')" />
              <el-button
                type="text"
                size="mini"
                v-if="scope.row.fileName.includes('pdf')"
                @click="previewFile(scope.row)"
                >预览</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <!-- 附件报告 -->
      </div>
      <!-- 发票信息 -->

      <!-- 保存按钮 -->
      <div class="foot_btn" v-if="[0, 2, 3, 5].includes(receiptStatus)">
        <el-button @click="goBack">取消</el-button>
        <el-button key="submit" type="primary" @click="submitSave('保存')" v-show="isEditWorkDetails">保存</el-button>
        <el-button
          key="submitForApproval"
          type="primary"
          v-hasPermission="'submitApproval'"
          v-if="[0, 1].includes(receiptStatus) && !isEditWorkDetails"
          @click="submitForApproval"
          >提交审定
        </el-button>

        <el-button
          type="primary"
          v-hasPermission="'submitInvoice'"
          @click="submitSave('提交发票')"
          v-if="receiptStatus == 2"
          >提交发票
        </el-button>
        <!-- <el-button
          v-hasPermission="'updateInvoice'"
          type="primary"
          @click="submitSave('更新发票凭证')"
          v-if="receiptStatus == 3"
          >更新发票凭证
        </el-button> -->
        <el-button v-hasPermission="'confirmPayment'" type="primary" @click="confirmPayment" v-if="receiptStatus == 3"
          >确认到款
        </el-button>
      </div>
      <!-- 保存按钮 -->

      <!-- 添加工单弹窗 -->
      <add-order-dialog
        ref="addOrderDialog"
        :customerTenantId="receipt.customerTenantId"
        v-if="addOrderDialogVisible"
        :orderType="orderType"
        :dialogVisible.sync="addOrderDialogVisible"
        @success="addOrderSuccess"
        :selectedOrderList="orders"
      />
      <!-- 添加工单弹窗 -->
      <!-- 编辑收款单信息弹窗 -->
      <receipt-dialog
        :hasOrderList="hasOrderList"
        :receiptStatus="receiptStatus"
        ref="receiptDialog"
        title="修改收款单基本信息"
        @success="settlementReceiptUpdate"
        :visible.sync="isDialogVisible"
      />
      <!-- 编辑收款单信息弹窗 -->
      <!-- 跟踪流程弹窗 -->
      <FlowInfo ref="flowInfo" :orderNo="receipt.receiptNo" :orderEvents="receiptTypeFlowList" />
      <!-- 跟踪流程弹窗 -->
      <!-- 维修单电子工单弹窗 -->
      <repair-order-preview-detail v-if="previewVisible" :orderNo="previewOrderNo" :visible.sync="previewVisible" />
      <!-- 工程单电子工单弹窗 -->
      <engineering-order-preview-detail
        v-if="engineeringPreviewVisible"
        :orderNo="previewOrderNo"
        :visible.sync="engineeringPreviewVisible"
      />
    </div>
  </div>
</template>

<script>
import ReceiptTag from './components/ReceiptTag.vue'
import downLoadFile from '@/utils/downLoadFile'
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import { receiptTypeFlowList } from '@/utils/enum'
import EngineeringOrderPreviewDetail from '@/views/OrderPreviewDetail/engineeringPreviewDetail.vue'
import {
  settlementReceiptUpdate,
  settlementReceiptDetail,
  settlementReceiptDetailUpdate,
  settlementReceiptDetailSubmit,
  settlementReceiptPayment,
  settlementReceiptInvoicesDelete,
  settlementReceiptOtherFileDelete
} from '@/apis/settlementCenter'
import BackToLastPage from '@/components/backToLastPage/index'
import AddOrderDialog from './components/AddOrderDialog.vue'
import ReceiptDialog from './components/ReceiptDialog.vue'
import FileUpload from './components/FileUpload.vue'
import dayjs from 'dayjs'
import InvoiceUpload from './components/InvoiceUpload.vue'
import OtherFileUpload from './components/OtherFileUpload.vue'
import RepairOrderPreviewDetail from '../OrderPreviewDetail/repairOrderPreviewDetail.vue'
import InvoiceInfoSelect from './components/InvoiceInfoSelect.vue'
export default {
  name: 'receiptManagementDetails',
  components: {
    BackToLastPage,
    AddOrderDialog,
    ReceiptDialog,
    FileUpload,
    ReceiptTag,
    FlowInfo,
    InvoiceUpload,
    OtherFileUpload,
    RepairOrderPreviewDetail,
    EngineeringOrderPreviewDetail,
    InvoiceInfoSelect
  },
  props: {},
  data() {
    return {
      loading: false,
      workDetails: [],
      addOrderDialogVisible: false,
      isDialogVisible: false,
      attachmentFiles: [], // 附件
      otherVoucherList: [], // 其他凭证
      invoices: [], //发票列表
      orders: [], //工单列表
      otherFiles: [], //其他凭证列表
      receipt: {}, //产值收款-收款单-头部信息详情
      reportFiles: [], // 附件报告列表
      advanceInvoice: {}, // 产值收款-收款单-开票信息-请求对象
      moduleConfig: [], // 模块配置
      isEditWorkDetails: false, // 是否编辑工单详情,
      orderType: '1',
      receiptTypeFlowList,
      previewVisible: false,
      previewOrderNo: '',
      engineeringPreviewVisible: false
    }
  },

  computed: {
    // 是否显示发票信息选择
    isShowInvoiceInfoSelect() {
      return this.moduleConfig.includes('INFO_SETTLE')
    },
    backUrl() {
      return this.$route.query.back || '/ReceiptManagement/receiptManagement'
    },
    receiptId() {
      return this.$route.query.receiptId
    },
    // 收款单详情
    receiptDetail() {
      const orderIds = this.orders.map((item) => item.id)
      return {
        receiptId: this.receiptId,
        invoices: this.invoices,
        orderIds,
        otherFiles: this.otherFiles,
        reportFiles: this.reportFiles,
        advanceInvoice: this.isShowInvoiceInfoSelect ? { ...this.advanceInvoice, receiptId: this.receiptId } : null, // 提前开票信息
        moduleConfig: this.moduleConfig // 模块配置
      }
    },
    // 收款单状态
    receiptStatus() {
      return this.receipt.status
    },
    // 发票总金额
    invoiceTotalAmount() {
      return this.turnToRightNumber(this.invoices.reduce((pre, cur) => pre + cur.amount, 0))
    },
    // 工单总金额
    orderTotalAmount() {
      return this.turnToRightNumber(this.orders.reduce((pre, cur) => pre + cur.amount, 0))
    },
    // 总金额
    totalAmount() {
      return this.turnToRightNumber(this.invoiceTotalAmount + this.orderTotalAmount)
    },
    subInvoicestotalAmount() {
      return this.turnToRightNumber(this.advanceInvoice.subInvoices.reduce((pre, cur) => pre + cur.amount, 0))
    },

    // 是否有工单
    hasOrderList() {
      return this.orders.length > 0
    },
    // 客户租户ID
    customerTenantId() {
      return this.receipt.customerTenantId
    }
  },
  watch: {},
  created() {
    this.getOrderDetail() // 获取收款单详情
  },
  filters: {
    // 订单类型
    orderTypeFilter(val) {
      // 1-维修单、2-维修单、3-巡检单、4-事项单
      switch (val) {
        case 1:
          return '维修单'
        case 2:
          return '工程单'
        case 3:
          return '巡检单'
        case 4:
          return '事项单'
        default:
          return '--'
      }
    },
    // 时间格式化
    formatDateFilter(val) {
      return dayjs(+val).format('YYYY-MM-DD HH:mm:ss') || '--'
    },
    // 年月日格式化
    formatDateFilter2(val) {
      return dayjs(+val).format('YYYY-MM-DD') || '--'
    },

    filterStr(val) {
      return val ? val : '--'
    },
    // 文件大小
    filterFileSize(size) {
      // 根据文件大小计算出KB
      const kb = Math.floor(size / 1024)
      // 根据KB计算出MB
      const mb = Math.floor(kb / 1024)
      return mb > 0 ? `${mb}MB` : `${kb}KB`
    }
  },
  methods: {
    formatTime1(startTime, endTime) {
      let startTimeStr = '--'
      let endTimeStr = '--'
      if (startTime) {
        startTimeStr = dayjs(startTime * 1).format('YYYY-MM-DD')
      }
      if (endTime) {
        endTimeStr = dayjs(endTime * 1).format('YYYY-MM-DD')
      }
      return `${startTimeStr} 至 ${endTimeStr}`
    },
    // 确认到款
    async confirmPayment() {
      try {
        await this.$esConfirm({ content: `收款单：${this.receipt.receiptNo}确认到款？` })
        await settlementReceiptPayment({
          receiptId: this.receiptId
        })
        this.goBack()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 预览文件
    previewFile(row) {
      window.open(row.url)
    },
    addOrderSuccess(orderList) {
      this.orders = [...this.orders, ...orderList]
    },
    // 保存
    async submitSave(msg) {
      try {
        if (this.isShowInvoiceInfoSelect) {
          if (!this.advanceInvoice) {
            return this.$message.error('请选择所属业务')
          }
          if (!this.advanceInvoice.business) {
            return this.$message.error('请选择所属业务')
          }
          if (!this.advanceInvoice.contractCode) {
            return this.$message.error('请选择合同编号')
          }
          if (!this.advanceInvoice.invoiceMarket) {
            return this.$message.error('请选择开票市场')
          }
          if (!this.advanceInvoice.invoiceType) {
            return this.$message.error('请选择开票类型')
          }
          if (!this.advanceInvoice.launchInvoiceId) {
            return this.$message.error('请选择开票单位')
          }
          if (!this.advanceInvoice.projectCode) {
            return this.$message.error('请选择项目编号')
          }
          if (!this.advanceInvoice.subInvoices || !this.advanceInvoice.subInvoices.length) {
            return this.$message.error('至少添加一个待开发票要求')
          }
          if (this.subInvoicestotalAmount !== this.orderTotalAmount) {
            return this.$message.error('发票金额和对账单金额不一致')
          }
        }
        this.loading = true
        await settlementReceiptDetailUpdate(this.receiptDetail)
        this.isEditWorkDetails = false
        this.$message.success(`${msg}成功`)

        msg === '保存' ? this.getOrderDetail() : this.goBack()
        // this.getOrderDetail()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },

    // 更新收款单
    async settlementReceiptUpdate(form) {
      try {
        await settlementReceiptUpdate(form)
        this.isDialogVisible = false
        this.$message.success('更新收款单成功')
        this.getOrderDetail()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取收款单详情
    async getOrderDetail() {
      try {
        this.loading = true
        const { invoices, orders, otherFiles, receipt, reportFiles, advanceInvoice, moduleConfig } =
          await settlementReceiptDetail(this.receiptId)
        this.invoices = invoices || []
        this.orders = orders || []
        this.otherFiles = otherFiles || []
        this.receipt = receipt || {}
        this.reportFiles = reportFiles || []
        this.moduleConfig = moduleConfig || []
        this.advanceInvoice = advanceInvoice || {
          business: '安防业务',
          invoiceType: '正常开票',
          invoiceMarket: '存量市场',

          subInvoices: []
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 提交审定
    async submitForApproval() {
      try {
        this.loading = true

        await settlementReceiptDetailSubmit({
          receiptId: this.receiptId
        })
        this.$message.success('提交审定成功')
        // this.getOrderDetail()
        this.goBack()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 工单列表打包下载
    async downloadWorkOrderList() {
      console.log('工单列表打包下载')
      await downLoadFile(
        `/api/drsp_elf/settlement/receipt/order/export`,
        `收款单-${this.receipt.receiptNo}-工单列表.xlsx`,
        'POST',
        {
          receiptId: this.receiptId
        }
      )
    },
    // 结算单打包下载
    async downloadSettlementList() {
      console.log('结算单打包下载')
      await downLoadFile(
        '/api/drsp_elf/settlement/receipt/order/download',
        `收款单-${this.receipt.receiptNo}-清单结算表.zip`,
        'POST',
        {
          receiptId: this.receiptId
          // fileType: 'OTHER'
        }
      )
    },
    // 其他凭证打包下载
    async batchDownloadOtherCertificates() {
      console.log('其他凭证打包下载')
      await downLoadFile(
        '/api/drsp_elf/settlement/receipt/file/download',
        `收款单-${this.receipt.receiptNo}-发票凭证附件.zip`,
        'POST',
        {
          receiptId: this.receiptId,
          fileType: 'OTHER'
        }
      )
    },
    // 上传其他凭证
    uploadOtherCertificates() {
      console.log('上传其他凭证')
    },
    // 上传附件
    uploadAttachments() {
      console.log('上传附件')
    },
    // 附件报告打包下载
    async downloadAttachmentReports() {
      console.log('附件报告打包下载')
      await downLoadFile(
        '/api/drsp_elf/settlement/receipt/file/download',
        `收款单-${this.receipt.receiptNo}-工单列表附件.zip`,
        'POST',
        {
          receiptId: this.receiptId,
          fileType: 'REPORT'
        }
      )
    },
    // 发票打包下载
    async batchDownloadInvoices() {
      await downLoadFile(
        '/api/drsp_elf/settlement/receipt/invoices/download',
        `收款单-${this.receipt.receiptNo}-发票信息.zip`,
        'POST',
        {
          receiptId: this.receiptId
        }
      )
      console.log('发票打包下载')
    },
    // 删除其他凭证
    async delOtherVouchers({ id }) {
      try {
        await this.$esConfirm({ content: `确定删除？` })
        await settlementReceiptOtherFileDelete(id)
        this.$message.success('删除成功')
        this.getOrderDetail()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    // 删除发票
    async delInvoice({ id }) {
      try {
        await this.$esConfirm({ content: `确定删除？` })
        await settlementReceiptInvoicesDelete(id)
        this.$message.success('删除成功')
        this.getOrderDetail()
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 发票下载

    // 删除附件
    async delAttachment(index) {
      await this.$esConfirm({ content: `确定删除？` })
      this.reportFiles.splice(index, 1)
      this.$message.success('删除成功')
    },

    // 下载文件
    machineDownloadFile(fileName, url) {
      // console.log('fileName', fileName, 'url', url);
      var x = new XMLHttpRequest()
      x.open('GET', url, true)
      x.responseType = 'blob'
      x.onload = function () {
        var blob = x.response
        if ('msSaveOrOpenBlob' in navigator) {
          // IE导出
          window.navigator.msSaveOrOpenBlob(blob, fileName)
        } else {
          var a = document.createElement('a')
          a.download = fileName
          a.href = URL.createObjectURL(blob)
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
        }
      }
      x.send()
    },

    // 返回
    goBack() {
      const backUrl = this.$route.query.back || '/ReceiptManagement/receiptManagement'
      this.$router.push(backUrl)
    },
    // 添加订单
    addOrderFn(orderType) {
      this.orderType = orderType
      this.addOrderDialogVisible = true
      this.$nextTick(() => {
        this.$set(this.$refs.addOrderDialog.listQuery, 'customerId', this.receipt.customerId)
        this.$set(this.$refs.addOrderDialog.listQuery, 'providerId', this.receipt.providerId)
        this.$refs.addOrderDialog.getTableList()
      })
    },
    editOrderInfo() {
      // 编辑收款单信息
      this.isDialogVisible = true
      this.$set(this.$refs.receiptDialog.form, 'receiptTitle', this.receipt.receiptTitle)
      this.$set(this.$refs.receiptDialog.form, 'customerTenantId', this.receipt.customerTenantId)
      this.$set(this.$refs.receiptDialog.form, 'customerId', this.receipt.customerId)
      this.$set(this.$refs.receiptDialog.form, 'memo', this.receipt.memo)
      this.$set(this.$refs.receiptDialog.form, 'id', this.receiptId)
      this.$set(this.$refs.receiptDialog.form, 'receiptType', this.receipt.receiptType)
      this.$refs.receiptDialog.getTreeWithCustomerTenant()
    },
    editWorkDetails() {
      // 编辑工单及附件信息
      this.isEditWorkDetails = true
    },
    // 删除工单
    async delOrder(row, index) {
      await this.$esConfirm({ content: `确定删除？` })
      this.orders.splice(index, 1)
      this.$message.success('删除成功')
    },
    //   工单详情
    orderDetails(row) {
      this.previewOrderNo = row.orderNo
      if (row.orderNo.includes('WX')) {
        this.previewVisible = true
      }
      if (row.orderNo.includes('GCXM')) {
        this.engineeringPreviewVisible = true
      }
    },
    goSettlement(row) {
      console.log('结算单', row)
      let keyPath = {
        1: this.$pathKeys.MaintenanceProjectSettlementDetail,
        2: this.$pathKeys.EngineeringProjectSettlementDetail,
        3: this.$pathKeys.SettlementInspectionTaskDetail
      }
      this.$perHistory.push({
        key: keyPath[row.orderType],
        query: {
          id: row.id,
          status: row.status
        }
      })
    },
    //保留两位小数
    turnToRightNumber(x) {
      if (isNaN(x)) {
        return 0
      }
      return Math.round(+x * 100) / 100
    },
    uploadHandle(loading) {
      this.loading = loading
      // if (!loading) this.$message.success('上传成功')
    }
  }
}
</script>

<style scoped lang="less">
.receiptManagementDetails {
  background: transparent !important;

  .pageContent {
    margin: 20px;
    // background-color: #fff;
    height: calc(100vh - 56px - 40px);
    overflow-y: auto;

    .receipt {
      margin-bottom: 20px;
      padding: 15px 20px;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      background-color: #fff;

      .orderHeader {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 16px;
        font-weight: bold;
        margin-bottom: 10px;

        .tagStyle {
          margin-left: 10px;
        }

        .linkStyle {
          margin-left: 20px;
        }

        .amountInfo {
          text-align: right;
          color: #ff6600;
          font-weight: bold;
          font-size: 18px;
        }
      }

      .alignLabel {
        display: flex;
        margin-bottom: 15px;
        label {
          min-width: 90px;
          font-weight: bold;
          text-align: right;
        }
      }
    }

    .workDetails {
      padding: 15px 20px;
      // min-height: 500px;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      background-color: #fff;
      overflow-y: auto;

      .workHeader {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 16px;
        font-weight: bold;
        margin-bottom: 10px;
      }
      .collection-center-header {
        position: relative;
      }
      .collection-center-header::after {
        content: '';
        position: absolute;
        left: -10px;
        top: 55%;
        transform: translateY(-50%);
        width: 5px;
        height: 18px;
        background-color: #1c78fc;
        border-radius: 4px;
      }
    }
  }
}
.orderDetails {
  position: relative;
  .editButton {
    position: absolute;
    right: 8px;
    top: 0px;
  }
}
/deep/ .el-divider--horizontal {
  margin: 10px 0;
}
.describe {
  font-size: 14px;
  font-weight: 400;
  margin: 15px 0;
  text-align: right;
}
.amountColor {
  color: #ff6600;
}
.foot_btn {
  background-color: #fff;
  padding: 15px 20px;

  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow-y: auto;
  margin-top: 10px;
}
</style>
