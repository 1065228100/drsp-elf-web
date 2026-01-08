<template>
  <div class="invoice-info-container">
    <!-- 发票信息标题 -->
    <div class="workHeader collection-center-header">
      <span>发票信息</span>
    </div>
    <el-divider></el-divider>

    <!-- 发票设置表单 -->
    <div class="invoice-settings" v-if="!isPreviewFlag">
      <el-form :model="advanceInvoice" ref="invoiceForm" label-width="120px" class="invoice-form" :disabled="disabled">
        <el-row :gutter="20">
          <!-- 项目 -->
          <el-col :span="8">
            <el-form-item label="项目名称：">
              <el-select v-model="advanceInvoice.projectCode" placeholder="选择项目名称" class="full-width">
                <el-option :value="item.value" v-for="item in projectCodeList" :key="item.value" :label="item.label" />
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 合同 -->
          <el-col :span="8">
            <el-form-item label="合同名称：">
              <el-select v-model="advanceInvoice.contractCode" placeholder="选择合同名称" class="full-width">
                <el-option :value="item.value" v-for="item in contractCodeList" :key="item.value" :label="item.label" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="所属业务：">
              <el-input
                v-model="advanceInvoice.business"
                placeholder="选择所属业务"
                readonly
                disabled
                class="readonly-input"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="开票类型：">
              <el-input
                v-model="advanceInvoice.invoiceType"
                placeholder="请选择开票类型"
                readonly
                disabled
                class="readonly-input"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开票市场：">
              <el-select v-model="advanceInvoice.invoiceMarket" placeholder="请选择开票市场" class="full-width">
                <el-option
                  :label="item.label"
                  :value="item.value"
                  v-for="item in invoiceMarketList"
                  :key="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开票单位：">
              <el-select
                v-if="!disabled"
                filterable
                v-model="advanceInvoice.launchInvoiceId"
                placeholder="请选择开票单位"
                class="full-width"
              >
                <el-option
                  :label="`${item.invoiceTitle}(${item.bankName})`"
                  :value="item.id"
                  v-for="item in launchInvoiceList"
                  :key="item.id"
                />
              </el-select>
              <el-input
                v-else
                type="text"
                readonly
                v-model="launchInvoiceInfo.invoiceTitle"
                placeholder="请选择开票单位"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 信息提示框 -->
        <div class="info-box" v-if="providInvoiceInfo">
          <div class="info-content">
            <el-descriptions class="margin-top" :column="3">
              <el-descriptions-item label="税号">{{ providInvoiceInfo.taxNumber || '--' }}</el-descriptions-item>
              <el-descriptions-item label="电话">{{ providInvoiceInfo.tel || '--' }}</el-descriptions-item>
              <el-descriptions-item label="开户银行">{{ providInvoiceInfo.bankName || '--' }}</el-descriptions-item>
              <el-descriptions-item label="银行账号">
                {{ providInvoiceInfo.bankAccount || '--' }}
              </el-descriptions-item>
              <el-descriptions-item label="地址">{{ providInvoiceInfo.address || '--' }}</el-descriptions-item>
            </el-descriptions>
          </div>
        </div>
      </el-form>
    </div>

    <!-- 添加按钮 -->
    <div class="workHeader mb12" v-show="!disabled">
      <div class="flex-start">
        <h5>发票要求：</h5>
        <el-button type="primary" size="mini" @click="addInvoiceRequest" class="add-btn">
          + 添加待开发票要求
        </el-button>
      </div>
    </div>

    <!-- 发票要求表格 -->
    <el-table
      :data="advanceInvoice.subInvoices"
      class="mb20"
      style="width: 100%"
      :header-cell-style="{
        backgroundColor: '#f3f8ff!important'
      }"
    >
      <el-table-column type="index" label="序号" width="80" />
      <el-table-column prop="title" label="发票抬头" min-width="220" show-overflow-tooltip>
        <template slot-scope="{ row }">
          {{ getTitle(row) }}
        </template>
      </el-table-column>
      <el-table-column prop="ticketType" label="发票类型" width="150" show-overflow-tooltip />
      <el-table-column prop="ticketTax" label="发票税率" width="100" align="center" show-overflow-tooltip />
      <el-table-column prop="amount" label="金额" width="120" align="right" show-overflow-tooltip>
        <template slot-scope="scope">
          <span class="amountColor">{{ scope.row.amount }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="invoiceDesc"
        label="开票信息描述"
        min-width="220"
        show-overflow-tooltip
        :formatter="formatter"
      />
      <el-table-column prop="memo" label="备注" min-width="200" show-overflow-tooltip :formatter="formatter" />
      <el-table-column
        :formatter="formatter"
        prop="buildingAddress"
        label="建筑服务发生地(街道乡镇)"
        min-width="200"
        show-overflow-tooltip
      ></el-table-column>
      <el-table-column prop="operation" fixed="right" label="操作" min-width="200">
        <template v-slot="scope">
          <template v-if="!disabled">
            <el-button type="text" size="mini" @click="deleteInvoice(scope.$index)">删除</el-button>
            <el-divider direction="vertical" />
            <el-button type="text" size="mini" @click="previewInvoice(scope.row, false, scope.$index)">编辑</el-button>
          </template>
          <el-button v-else type="text" size="mini" @click="previewInvoice(scope.row)">预览</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 发票合计金额 -->
    <div class="describe amountColor">发票合计金额：{{ totalAmount || 0 }}</div>

    <!-- 添加发票要求对话框 -->
    <el-dialog
      custom-class="contentSettingDialog"
      :title="previewFlag ? '预览' : `${editIndex !== null ? '编辑' : '新增'}发票要求`"
      :visible.sync="dialogVisible"
      width="650px"
      :before-close="handleCancel"
    >
      <el-form :rules="rules" ref="newInvoice" :model="newInvoice" :disabled="previewFlag" label-width="140px">
        <el-form-item label="客户开票信息：" prop="invoiceId">
          <el-select v-model="newInvoice.invoiceId" filterable placeholder="请选择客户开票信息" class="full-width">
            <el-option
              :value="item.id"
              v-for="item in customerLaunchInvoiceList"
              :key="item.id"
              :label="item.invoiceTitle"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="customerInvoiceInfo">
          <!-- 信息提示框 -->
          <div class="info-box">
            <div class="info-content">
              <el-descriptions class="margin-top" :column="1">
                <el-descriptions-item label="税号">{{ customerInvoiceInfo.taxNumber || '--' }}</el-descriptions-item>
                <el-descriptions-item label="开户银行"
                  >{{ customerInvoiceInfo.bankName || '--' }}
                </el-descriptions-item>
                <el-descriptions-item label="电话">{{ customerInvoiceInfo.tel || '--' }}</el-descriptions-item>
                <el-descriptions-item label="银行账号"
                  >{{ customerInvoiceInfo.bankAccount || '--' }}
                </el-descriptions-item>
                <el-descriptions-item label="地址">
                  {{ customerInvoiceInfo.address || '--' }}
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="发票类型：" prop="ticketType">
          <el-select v-model="newInvoice.ticketType" placeholder="请选择发票类型" class="full-width">
            <el-option label="增值税普通发票" value="增值税普通发票" />
            <el-option label="增值税专用发票" value="增值税专用发票" />
          </el-select>
        </el-form-item>

        <el-form-item label="发票税率：" prop="ticketTax">
          <el-select v-model="newInvoice.ticketTax" placeholder="请选择税率" class="full-width">
            <el-option v-for="item in taxRateList" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="金额：" prop="amount">
          <el-input-number
            class="full-width"
            controls-position="right"
            v-model="newInvoice.amount"
            placeholder="请输入金额"
            type="number"
            :min="0"
            :precision="2"
          />
        </el-form-item>

        <el-form-item label="开票信息描述：">
          <el-input
            type="textarea"
            v-model="newInvoice.invoiceDesc"
            placeholder="请输入描述"
            maxlength="200"
            show-word-limit
            :autosize="{ minRows: 2, maxRows: 4 }"
          />
        </el-form-item>

        <el-form-item label="备注：">
          <el-input
            type="textarea"
            class="full-width"
            v-model="newInvoice.memo"
            placeholder="请输入备注"
            maxlength="200"
            :autosize="{ minRows: 2, maxRows: 4 }"
            show-word-limit
          />
        </el-form-item>

        <el-form-item
          label="建筑服务发生地："
          prop="buildingAddress"
          v-show="newInvoice.ticketTax == '9%'"
          :rules="[{ required: newInvoice.ticketTax == '9%', message: '请输入建筑服务发生地', trigger: 'blur' }]"
        >
          <el-input v-model="newInvoice.buildingAddress" placeholder="请输入建筑服务发生地(街道乡镇)" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer" v-show="!previewFlag">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="confirmAddInvoice">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { invoiceListWithTenantId, informatizationContractPageAPI } from '@/apis/settlementCenter'
import { mapState } from 'vuex'

export default {
  name: 'InvoiceInfoSelect',
  components: {},
  props: {
    customerTenantId: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // 订单信息
    orders: {
      type: Array,
      default: () => []
    },
    // 产值收款-收款单-开票信息-请求对象
    advanceInvoice: {
      type: Object,
      default: () => ({})
    },
    isPreviewFlag: {
      type: Boolean,
      default: false
    },
    orderTotalAmount: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      taxRateList: [
        { label: '13%', value: '13%' },
        { label: '11%', value: '11%' },
        { label: '9%', value: '9%' },
        { label: '6%', value: '6%' },
        { label: '5%', value: '5%' },
        { label: '3%', value: '3%' },
        { label: '1%', value: '1%' }
      ],

      dialogVisible: false,
      newInvoice: {
        invoiceId: '',
        ticketType: '',
        ticketTax: '',
        amount: 0,
        invoiceDesc: '',
        memo: '',
        buildingAddress: ''
      },
      editIndex: null, // 当前编辑的索引，null表示新增
      invoiceMarketList: [
        { value: '存量市场', label: '存量市场' },
        { value: '安防开拓', label: '安防开拓' },
        { value: '市场新型', label: '市场新型' },
        { value: '市场新型（市场拓展部）', label: '市场新型（市场拓展部）' }
      ],
      rules: {
        invoiceId: [{ required: true, message: '请选择客户开票信息', trigger: 'change' }],
        ticketTax: [{ required: true, message: '请选择发票税率', trigger: 'change' }],
        ticketType: [{ required: true, message: '请选择发票类型', trigger: 'change' }],
        amount: [{ required: true, message: '请输入金额', trigger: 'blur' }]
      },
      launchInvoiceList: [], // 服务商开票信息列表
      customerLaunchInvoiceList: [], // 客户开票信息列表,
      previewFlag: false, // 预览标志
      contractList: [] //合同列表
    }
  },
  computed: {
    ...mapState({
      tenantId: (state) => state.user.tenantId
    }),
    totalAmount() {
      return (
        this.advanceInvoice.subInvoices &&
        this.advanceInvoice.subInvoices.reduce((sum, item) => sum + (item.amount || 0), 0)
      )
    },
    // 获取已选工单所有合同编号（去重）
    contractCodeList: {
      get() {
        const contractMap = new Map(this.orders.map((item) => [item.contractCode, item.contractName])) // 创建map
        // 获取所有合同编号
        const arr = this.contractList
          .filter((item) => contractMap.has(item.contractCode))
          .map((item) => ({
            value: item.contractCode,
            label: item.contractName
          }))
        return arr
      },
      set(val) {}
    },

    // 获取已选工单所有项目编号（去重）
    projectCodeList: {
      get() {
        const map = new Map()
        this.orders.forEach((item) => {
          if (!map.has(item.projectCode)) {
            map.set(item.projectCode, {
              value: item.projectCode,
              label: item.projectName
            })
          }
        })
        return Array.from(map.values())
      },
      set(val) {}
    },
    // 服务商开票信息
    providInvoiceInfo() {
      if (this.advanceInvoice.launchInvoice) {
        return this.advanceInvoice.launchInvoice
      }
      return this.launchInvoiceList.find((item) => item.id === this.advanceInvoice.launchInvoiceId)
    },
    // 客户开票信息
    customerInvoiceInfo() {
      return this.customerLaunchInvoiceList.find((item) => item.id === this.newInvoice.invoiceId)
    },
    // 详情里的服务商发票信息
    launchInvoiceInfo() {
      return (this.advanceInvoice && this.advanceInvoice.launchInvoice) || {}
    }
  },
  watch: {
    dialogVisible: {
      handler(newVal) {
        // 弹窗关闭或者编辑的时候 不做剩余逻辑
        if (!newVal || this.editIndex !== null) return
        // 剩余 金额
        const surplusAmount = this.orderTotalAmount - this.totalAmount //> 0 ? this.orderTotalAmount - this.totalAmount : 0
        console.log('剩余金额', surplusAmount)
        this.$set(this.newInvoice, 'amount', surplusAmount)
      },
      immediate: true
    },
    customerTenantId: {
      handler(newVal) {
        if (newVal) {
          this.getCustomerLaunchInvoiceList()
        }
      },
      immediate: true
    },
    advanceInvoice: {
      handler(newVal) {
        if (newVal) {
          console.log('更新父组件', newVal)
          this.$emit('update:advanceInvoice', newVal)
        }
      },
      deep: true,
      immediate: true
    },
    projectCodeList: {
      handler(newVal) {
        if (newVal.length == 1) {
          this.$set(this.advanceInvoice, 'projectCode', newVal.at(0).value || '')
        }
      },
      deep: true,
      immediate: true
    },
    contractCodeList: {
      handler(newVal) {
        if (newVal.length == 1) {
          this.$set(this.advanceInvoice, 'contractCode', newVal.at(0).value || '')
        }
      },
      deep: true,
      immediate: true
    }
  },
  created() {
    this.getLaunchInvoiceList()
    this.informatizationContractPage()
  },
  methods: {
    // 获取合同list
    async informatizationContractPage(pageNo) {
      // if (!this.isShowContractCode) {
      //   return
      // } // 没有配置合同信息不请求
      try {
        pageNo = pageNo || 1
        const res = await informatizationContractPageAPI({
          pageNo,
          pageSize: 100,
          projectCode: this.advanceInvoice.projectCode || ''
        })
        this.contractList = [...this.contractList, ...(res.result || [])]
        if (this.contractList.length < res.total) {
          this.informatizationContractPage(pageNo + 1)
        }
      } catch (err) {
        this.contractList = []
      }
    },
    handleCancel() {
      this.dialogVisible = false
      this.$refs['newInvoice'].resetFields()
      this.editIndex = null
    },
    // 获取服务商开票信息列表
    async getLaunchInvoiceList() {
      try {
        const res = await invoiceListWithTenantId({
          tenantId: this.tenantId
        })
        this.launchInvoiceList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取客户开票信息列表
    async getCustomerLaunchInvoiceList() {
      try {
        const res = await invoiceListWithTenantId({
          tenantId: this.customerTenantId
        })
        this.customerLaunchInvoiceList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    addInvoiceRequest() {
      this.previewFlag = false
      this.dialogVisible = true
    },
    confirmAddInvoice() {
      this.$refs['newInvoice'].validate((valid) => {
        if (valid) {
          if (this.editIndex !== null) {
            // 编辑模式，替换原数据
            this.$set(this.advanceInvoice.subInvoices, this.editIndex, JSON.parse(JSON.stringify(this.newInvoice)))
            this.$message.success('编辑成功')
          } else {
            // 新增模式
            this.advanceInvoice.subInvoices.push(JSON.parse(JSON.stringify(this.newInvoice)))
            this.$message.success('新增成功')
          }
          this.handleCancel()
        }
      })
    },

    deleteInvoice(index) {
      this.$confirm('确定要删除这条发票要求吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.advanceInvoice.subInvoices.splice(index, 1)
          // 重新排序
          this.$message.success('删除成功')
        })
        .catch(() => {})
    },
    previewInvoice(row, previewFlag = true, index = null) {
      this.previewFlag = previewFlag
      this.dialogVisible = true
      // 深拷贝，避免直接修改原数据
      this.newInvoice = JSON.parse(JSON.stringify(row))
      this.editIndex = index
    },
    getFormData() {
      return {
        // ...this.advanceInvoice,
        invoiceRequests: this.invoiceRequests,
        totalAmount: this.totalAmount
      }
    },
    getTitle(row) {
      if (row.invoice) {
        return row.invoice.invoiceTitle
      }
      const item = this.customerLaunchInvoiceList.find((item) => item.id === row.invoiceId || row.id)
      return (item && item.invoiceTitle) || '--'
    },
    formatter(row, column) {
      return row[column.property] || '--'
    }
  }
}
</script>

<style scoped>
.invoice-info-container {
  background: #fff;
  padding: 15px 20px;
  border-radius: 4px;
  margin: 20px 0;
}

.workHeader {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.collection-center-header {
  font-size: 16px;
  font-weight: 600;
  color: #333;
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
.mb12 {
  margin-bottom: 12px;
}

.mb20 {
  margin-bottom: 20px;
}

.flex-start {
  display: flex;
  align-items: center;
}

.flex-start h5 {
  margin: 0 10px 0 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.invoice-settings {
  /* background: #fafafa; */
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.invoice-form {
  margin-bottom: 0;
}

.readonly-input .el-input__inner {
  background-color: #f5f5f5;
  color: #666;
}

.full-width {
  width: 100%;
}

.info-box {
  margin: 15px 0;
  padding: 15px;
  border: 1px dashed #d9d9d9;
  border-radius: 4px;
  /* background: #fafafa; */
}

.info-content {
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.add-btn {
  background: #1c78fc;
  border-color: #1c78fc;
}

.add-btn:hover {
  background: #409eff;
  border-color: #409eff;
}

.describe {
  font-size: 14px;
  color: #333;
  text-align: right;
  margin-bottom: 15px;
}

.amountColor {
  color: #ff6b35;
  /* font-weight: bold; */
}

.dialog-footer {
  text-align: right;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .invoice-info-container {
    padding: 10px;
  }

  .invoice-settings {
    padding: 15px;
  }
}
</style>
