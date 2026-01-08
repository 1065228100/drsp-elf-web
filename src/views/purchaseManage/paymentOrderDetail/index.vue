<!-- 付款单详情 -->
<template>
  <div>
    <div class="app-container" v-loading="pageLoading">
      <!-- 抬头标题 -->
      <el-page-header title="" :content="paymentId ? '付款单详情' : '新建付款单'" @back="goBack" />

      <el-divider></el-divider>
      <OrderHeader title="付款单" v-if="orderNo" :orderNo="orderNo" :status="flowStatus" :statusMap="flowStatusMap">
      </OrderHeader>
      <el-form ref="form" :model="form" :rules="rules" :disabled="disabled" label-width="140px" class="project-form">
        <el-row :gutter="24">
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="付款单编号" prop="paymentCode">
              <el-input disabled v-model="form.paymentCode"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="申请日期" prop="paymentTime">
              <el-input disabled v-model="form.paymentTime"></el-input>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="供应商" prop="supplierId">
              <el-select
                @change="changeSupplier"
                clearable
                filterable
                v-model="form.supplierId"
                placeholder="请选择供应商"
              >
                <el-option
                  v-for="item in supplierList"
                  :key="item.supplierId"
                  :label="item.supplierName"
                  :value="item.supplierId"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="账期" prop="paymentDays">
              <el-input clearable disabled v-model="form.paymentDays" placeholder="0"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="应付账款" prop="totalAmount">
              <el-input clearable disabled v-model="form.totalAmount" placeholder="请输入应付账款"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开户银行" prop="bankName">
              <el-input clearable disabled v-model="form.bankName" placeholder="请输入开户银行"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开户账号" prop="bankAccount">
              <el-input clearable disabled v-model="form.bankAccount" placeholder="请输入开户账号"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="税号" prop="taxNumber">
              <el-input clearable disabled v-model="form.taxNumber" placeholder="请输入税号"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="付款类别" prop="paymentWay">
              <el-select filterable clearable v-model="form.paymentWay" placeholder="请选择付款类别">
                <el-option label="自主采购" value="自主采购"></el-option>
                <el-option label="对外合作" value="对外合作"></el-option>
                <el-option label="其他" value="其他"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="付款方式" prop="paymentType">
              <el-select filterable clearable v-model="form.paymentType" placeholder="请选择付款方式">
                <el-option label="银行转账" value="银行转账"></el-option>
                <el-option label="银行承兑" value="银行承兑"></el-option>
                <el-option label="现金" value="现金"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="8">
            <el-form-item label="应收发票" prop="invoiceAmount">
              <el-input clearable disabled v-model="form.invoiceAmount" placeholder="请输入应收发票"></el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="8">
            <el-form-item label="本次付款金额" prop="paymentAmount">
              <el-input-number
                style="width: 100%"
                clearable
                v-model="form.paymentAmount"
                :min="1"
                :precision="2"
                controls-position="right"
                placeholder="请输入本次付款金额"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 备注 -->
        <el-form-item label="备注">
          <el-input
            type="textarea"
            :rows="3"
            v-model="form.memo"
            placeholder="请输入备注"
            class="full-width"
          ></el-input>
        </el-form-item>

        <!-- 附件上传 -->
        <el-form-item label="附件上传">
          <file-upload
            :limit="9"
            accept=".rar,.zip,.doc,.docx,.pdf,.jpg,.png"
            btnName="上传文件"
            :file-list.sync="form.attachmentFiles"
            type="default"
            icon="el-icon-upload2"
          />
        </el-form-item>
      </el-form>

      <!-- 按钮 -->
      <div class="form-buttons">
        <el-button @click="goBack" class="confirm-btn">返回</el-button>
        <el-button @click="handleCancel" class="cancel-btn" v-hasPermission="'cancel'" v-if="isShowBtn('cancel')"
          >取消</el-button
        >
        <el-button @click="handleRevoke" class="cancel-btn" v-hasPermission="'revoke'" v-if="isShowBtn('revoke')"
          >撤销</el-button
        >

        <el-button
          type="danger"
          v-hasPermission="'approve'"
          v-if="isShowBtn('approve')"
          @click="handleApproved(false)"
          class="cancel-btn"
          >审核不通过</el-button
        >
        <el-button
          type="primary"
          v-hasPermission="'approve'"
          @click="handleApproved(true)"
          class="cancel-btn"
          v-if="isShowBtn('approve')"
          >审核通过</el-button
        >

        <el-button type="primary" v-if="isShowBtn('submit')" @click="submitForm" class="confirm-btn">提交</el-button>

        <el-button
          type="primary"
          v-hasPermission="'edit'"
          v-if="(isShowBtn('edit') || isShowBtn('restart')) && disabled"
          @click="disabled = false"
          class="confirm-btn"
          >编辑</el-button
        >
        <el-button
          type="primary"
          @click="submitForm"
          v-hasPermission="'restart'"
          v-if="isShowBtn('restart') && !disabled"
          class="confirm-btn"
          >重新发起</el-button
        >
      </div>
    </div>
  </div>
</template>

<script>
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'
import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
import AddTabsEquipmentDialog from '@/views/eventOrder/order/audit/addTabsEquipmentDialog.vue'
import {
  supplierList,
  purchasePaymentCreate,
  purchasePaymentDetail,
  purchasePaymentApprove,
  purchasePaymentRevoke,
  purchasePaymentSupplier
} from '@/apis/settlementCenter'
import OrderHeader from '@/views/materialRequestManage/materialRequestForm/components/OrderHeader.vue'
import { flowStatusMap } from '@/utils/enum'
import dayjs from 'dayjs'

export default {
  name: 'paymentOrderDetail',
  components: {
    AddTabsEquipmentDialog,
    FileUpload,
    FlowTag,

    OrderHeader
  },
  data() {
    return {
      // 状态按钮配置（只根据 flowStatus）
      actionConfig: {
        READY_APPROVE: ['approve', 'revoke'], // 待审核
        REJECT: [], // 已拒绝
        REVOKE: [], // 已撤销
        FINISH: [] // 已完成（禁止操作）
      },

      isShowAddTabsEquipmentDialog: false,

      flowStatusMap,
      form: {
        backEquipments: []
      },
      rules: {
        supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
        paymentWay: [{ required: true, message: '请选择付款方式', trigger: 'change' }],
        paymentType: [{ required: true, message: '请选择付款条件', trigger: 'change' }],
        paymentAmount: [{ required: true, message: '请输入本次付款金额', trigger: 'change' }]
      },

      pageLoading: false,
      disabled: false,

      supplierList: [] // 供应商列表,
    }
  },
  created() {
    this.getSupplierList()
  },
  mounted() {
    this.paymentId ? (this.disabled = true) : (this.disabled = false)
    this.getDetail()
  },
  beforeDestroy() {},
  watch: {},
  computed: {
    flowStatus() {
      return this.form.flowStatus || ''
    },
    orderStatus() {
      return this.form.orderStatus || ''
    },
    // 合同id
    paymentId() {
      return this.$route.query.paymentId || ''
    },
    orderNo() {
      return this.form.paymentCode || ''
    }
  },

  methods: {
    async getPurchasePaymentSupplier() {
      try {
        if (!this.form.supplierId) return
        const { invoiceAmount, totalAmount } = await purchasePaymentSupplier(this.form.supplierId)
        this.form = {
          ...this.form,
          invoiceAmount,
          totalAmount
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    changeSupplier(id) {
      const supplier = this.supplierList.find((item) => item.supplierId === id) || {}
      this.getPurchasePaymentSupplier()
      this.form = {
        ...this.form,
        taxNumber: supplier.taxNumber || '', // 纳税人识别号
        paymentDays: supplier.paymentDays || '', // 账期
        bankAccount: supplier.bankAccount || '', // 银行账号
        bankName: supplier.bankName || '' // 银行名称
      }
    },
    getAvailableActions(flowStatus) {
      // 新增时（状态为空） -> 只显示提交
      if (!flowStatus) {
        return ['submit']
      }
      return this.actionConfig[flowStatus] || []
    },

    // 判断某个按钮是否显示
    isShowBtn(btnKey) {
      const actions = this.getAvailableActions(this.flowStatus)
      return actions.includes(btnKey)
    },
    // 审核
    async handleApproved(approved) {
      const memo = await this.$esPrompt({
        content: `是否${approved ? '通过' : '拒绝'}审核？`,
        title: '提示',
        inputName: '',
        rules: { value: [{ required: false, message: '审核原因不能为空', trigger: 'blur' }] },
        maxlength: 120,
        labelWidth: '0px',
        inputType: 'textarea',
        placeholder: '请输入审核原因',
        isShowCustomizeTitle: true
      })
      try {
        this.pageLoading = true
        await purchasePaymentApprove({
          id: this.paymentId,
          approved,
          memo
        })
        this.$message.success(`${approved ? '通过' : '拒绝'}成功`)
        this.goBack()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },

    // 撤销
    async handleRevoke() {
      const memo = await this.$esPrompt({
        content: `是否撤销？`,
        title: '提示',
        inputName: '',
        rules: { value: [{ required: false, message: '撤销原因不能为空', trigger: 'blur' }] },
        maxlength: 120,
        labelWidth: '0px',
        inputType: 'textarea',
        placeholder: '请输入撤销原因',
        isShowCustomizeTitle: true
      })
      try {
        this.pageLoading = true
        await purchasePaymentRevoke({
          id: this.paymentId,
          memo
        })
        this.$message.success('撤销成功')
        this.goBack()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    async handleDelete(row, index) {
      await this.$esConfirm({ content: `确定删除当前器材？` })
      this.form.backEquipments.splice(index, 1)
    },

    // 获取供应商列表
    async getSupplierList() {
      try {
        const data = await supplierList()
        this.supplierList = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    handleExport() {},
    goBack() {
      this.resetForm()
      this.$router.go(-1)
    },

    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          // 这里可以调用接口提交数据
          try {
            this.pageLoading = true
            const query = {
              ...this.form
            }
            await purchasePaymentCreate(query)
            this.$message.success(`新增成功！`)
            this.goBack()
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          } finally {
            this.pageLoading = false
          }
        }
      })
    },
    resetForm() {
      this.$refs.form.resetFields()
    },

    async getDetail() {
      if (!this.paymentId) return
      try {
        this.pageLoading = true
        const data = await purchasePaymentDetail({ paymentId: this.paymentId })
        data.paymentTime = dayjs(+data.paymentTime).format('YYYY-MM-DD HH:mm:ss')

        data.attachmentFiles.forEach((item) => {
          item.name = item.fileName
        })

        this.form = JSON.parse(JSON.stringify(data))
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    }
  }
}
</script>

<style scoped>
.app-container {
  box-sizing: border-box;
  padding: 20px;
  background-color: #fff;
  border-radius: 20px;
  height: auto !important;
}

.create-page {
  background: #fff;
  padding: 30px 35px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8eaec;
  width: 100%;
}

.project-form {
  margin-top: 20px;
  /* width: 80%; */
  /*  max-width: 1400px;*/
}

/* 表单整体行距 */
.el-form-item {
  margin-bottom: 24px;
}

/* 必填字段标识 */
.el-form-item.is-required .el-form-item__label::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

/* 输入框、下拉、日期统一高度和样式 */
.full-width {
  width: 100%;
}

.el-input,
.el-select,
.el-date-picker {
  width: 100%;
}

.el-input__inner,
.el-select .el-input__inner,
.el-date-editor .el-input__inner {
  height: 40px;
  line-height: 40px;
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
}

.el-input__inner:focus,
.el-select .el-input__inner:focus,
.el-date-editor .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 搜索按钮样式 */
.search-btn {
  background-color: #f5f7fa;
  border-color: #dcdfe6;
  color: #606266;
  border-radius: 0 6px 6px 0;
}

.search-btn:hover {
  background-color: #e4e7ed;
  border-color: #c0c4cc;
}

/* 签订机构选择器 */
.scope-selector {
  position: relative;
  display: flex;
  align-items: center;
}

.scope-link {
  font-weight: 500;
  color: #409eff;
  cursor: pointer;
  transition: color 0.3s ease;
}

.scope-line {
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg, #f56c6c, transparent);
  margin-left: 10px;
  border-radius: 1px;
}

/* 文本域样式 */
.el-textarea .el-textarea__inner {
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
  resize: vertical;
}

.el-textarea .el-textarea__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 按钮区域 */
.form-buttons {
  /* text-align: center; */
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #ebeef5;
}

.confirm-btn {
  /* background: linear-gradient(135deg, #409eff, #66b1ff);
  border: none;
  padding: 12px 30px;
  font-size: 14px;
  border-radius: 6px; */
  transition: all 0.3s ease;
}

.confirm-btn:hover {
  /* background: linear-gradient(135deg, #66b1ff, #409eff); */
  transform: translateY(-1px);
  /* box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3); */
}

/* 日期选择器样式 */
.el-date-editor {
  width: 100%;
}

.el-date-editor .el-range-separator {
  color: #909399;
}
.el-divider--horizontal {
  margin: 10px 0;
}
</style>
