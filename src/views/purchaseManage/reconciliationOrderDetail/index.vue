<!-- 勾稽单详情 -->
<template>
  <div>
    <div class="app-container" v-loading="pageLoading">
      <!-- 抬头标题 -->
      <el-page-header title="" :content="checkId ? '勾稽单详情' : '新建勾稽单'" @back="goBack" />

      <el-divider></el-divider>
      <OrderHeader title="勾稽单" v-if="orderNo" :orderNo="orderNo" :status="flowStatus" :statusMap="flowStatusMap">
        <template #statusTag></template>
      </OrderHeader>
      <el-form ref="form" :model="form" :rules="rules" :disabled="disabled" label-width="140px" class="project-form">
        <el-row :gutter="24">
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="勾稽单编号" prop="checkFormCode">
              <el-input disabled v-model="form.checkFormCode"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="勾稽人" prop="checkPersonName">
              <el-input disabled v-model="form.checkPersonName"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="勾稽日期" prop="createTime">
              <el-input disabled v-model="form.createTime"></el-input>
            </el-form-item>
          </el-col>

          <!-- 供应商 & 退货金额 & 退货数量-->
          <el-col :span="8">
            <el-form-item label="供应商" prop="supplierId">
              <el-select clearable filterable v-model="form.supplierId" placeholder="请选择供应商">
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
            <el-form-item label="发票日期" prop="invoiceDate">
              <el-date-picker
                v-model="form.invoiceDate"
                type="date"
                placeholder="发票日期"
                value-format="yyyy-MM-dd"
                class="full-width"
              ></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="发票金额" prop="invoiceAmount">
              <el-input-number
                clearable
                v-model="form.invoiceAmount"
                controls-position="right"
                :precision="2"
                placeholder="0"
              ></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="发票号码" prop="invoiceNumber">
              <el-input clearable v-model.trim="form.invoiceNumber" placeholder="0"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="勾稽总金额" prop="amount">
              <el-input clearable disabled v-model="form.amount" placeholder="0"></el-input>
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

      <div class="flex-space-between mb14">
        <div class="flex-start">
          <h3 style="mr20">勾稽货品清单：</h3>
          <el-button size="small" :disabled="disabled" @click="isShowAddTabsEquipmentDialog = true">
            <i class="el-icon-plus"></i>选择货品</el-button
          >
        </div>
        <div>货品总数：{{ purchaseNumberTotal }}</div>
      </div>

      <el-table :data="form.checkEquipments" style="width: 100%" border>
        <el-table-column prop="purchaseFormCode" label="采购单编号" min-width="120" />
        <!-- <el-table-column prop="storeFormCode" label="入库单编号" min-width="120" /> -->
        <el-table-column prop="storeDate" label="入库日期" min-width="200" :formatter="formatterDateTime" />
        <el-table-column prop="groupName" label="货品类型" min-width="150" />
        <el-table-column prop="equipmentName" label="货品名称" min-width="120" />
        <el-table-column prop="modelNumber" label="货品型号" min-width="120" />
        <el-table-column prop="brand" label="货品品牌" min-width="120" />
        <el-table-column prop="unit" label="单位" min-width="120" />
        <el-table-column
          prop="canCheckQuantity"
          label="待勾稽数量"
          min-width="120"
          :formatter="formatter"
          v-if="!this.checkId"
        />
        <el-table-column prop="checkQuantity" label="已勾稽量" min-width="120" v-if="!this.checkId" />
        <el-table-column prop="purchaseUnitPrice" label="单价" min-width="120" />
        <el-table-column prop="quantity" label="本次勾稽数量" min-width="160">
          <template slot-scope="{ row }">
            <el-input
              :disabled="disabled"
              size="small"
              @blur="onChangeCell(row, 'quantity')"
              type="number"
              v-model.trim.number="row.quantity"
            />
          </template>
        </el-table-column>

        <el-table-column prop="amount" label="本次勾稽金额" min-width="160"></el-table-column>
        <el-table-column prop="serialFlag" label="序列号" min-width="150">
          <template slot-scope="{ row }">
            {{ row.serialFlag ? '是' : '否' }}
          </template>
        </el-table-column>
        <!-- <el-table-column prop="memo" label="备注" min-width="120" /> -->
        <el-table-column prop="address" label="操作" width="100" fixed="right">
          <template slot-scope="{ row, $index }">
            <el-button size="small" type="text" :disabled="disabled" @click="handleDelete(row, $index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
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

    <!-- 新库存器材选择添加弹窗 -->
    <EquipmentDialog
      :supplierName="supplierName"
      :supplierId="form.supplierId"
      :disabledEquipmentList="form.checkEquipments"
      :isShowDialog.sync="isShowAddTabsEquipmentDialog"
      @success="addEquipmentBack"
      title="选择勾稽货品"
      type="check"
    />
  </div>
</template>

<script>
import Decimal from 'decimal.js'

import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
import EquipmentDialog from '@/views/purchaseManage/purchaseReturnDetail/components/EquipmentDialog.vue'
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'
import {
  supplierList,
  purchaseCheckCreate,
  purchaseCheckDetail,
  purchaseCheckApprove,
  purchaseCheckRevoke
} from '@/apis/settlementCenter'
import OrderHeader from '@/views/materialRequestManage/materialRequestForm/components/OrderHeader.vue'
import { purchaseOrderStatusMap, flowStatusMap } from '@/utils/enum'
import dayjs from 'dayjs'
import { formatterDateTime, formatter } from '@/utils/util'

export default {
  name: 'purchaseReturnDetail',
  components: {
    EquipmentDialog,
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
      formatterDateTime,
      formatter,
      isShowAddTabsEquipmentDialog: false,
      purchaseOrderStatusMap,
      flowStatusMap,
      form: {
        checkEquipments: []
      },
      rules: {
        supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
        invoiceDate: [{ required: true, message: '退货数量不能为空', trigger: 'change' }],
        invoiceAmount: [{ required: true, message: '请输入发票金额不能为空', trigger: 'blur' }],
        invoiceNumber: [{ required: true, message: '请输入发票号码不能为空', trigger: 'blur' }],
        amount: [{ required: true, message: '勾稽总金额不能为空', trigger: 'change' }]
      },

      pageLoading: false,
      disabled: false,
      status: 'FINISH',

      supplierList: [] // 供应商列表,
    }
  },
  created() {
    this.getSupplierList()
  },
  mounted() {
    this.checkId ? (this.disabled = true) : (this.disabled = false)
    this.getDetail()
  },
  beforeDestroy() {},
  watch: {
    'form.checkEquipments': {
      handler(newVal, oldVal) {
        setTimeout(() => {
          this.$set(this.form, 'amount', this.amountTotal)
        }, 100)
      },
      deep: true
    }
  },
  computed: {
    // 供应商名称
    supplierName() {
      if (!this.form.supplierId) return ''
      const supplier = this.supplierList.find((item) => item.supplierId === this.form.supplierId)
      return supplier.supplierName || ''
    },
    flowStatus() {
      return this.form.flowStatus || ''
    },
    orderStatus() {
      return this.form.orderStatus || ''
    },
    // 合同id
    checkId() {
      return this.$route.query.checkId || ''
    },
    orderNo() {
      return this.form.checkFormCode || ''
    },

    // 总金额
    amountTotal() {
      if (this.form.checkEquipments.length === 0) return 0
      const total = this.form.checkEquipments.reduce((total, item) => {
        return total + Number(item.amount) || 0
      }, 0)
      return this.formatValue(total, 2)
    },
    // 总数量
    purchaseNumberTotal() {
      return this.form.checkEquipments.reduce((total, item) => {
        return total + Number(item.quantity) || 0
      }, 0)
    }
  },

  methods: {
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
        await purchaseCheckApprove({
          id: this.checkId,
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
        await purchaseCheckRevoke({
          id: this.checkId,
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
      this.form.checkEquipments.splice(index, 1)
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
    // 新增设备
    addEquipmentBack(data) {
      data.forEach((item) => {
        item.quantity = item.canCheckQuantity // 设置默认 勾稽数量
        item.amount = this.formatValue(item.purchaseUnitPrice * item.quantity)
      })
      // 只添加未存在的器材，避免重复
      const existingIds = this.form.checkEquipments.map((item) => item.equipmentId)
      const newItems = data.filter((item) => !existingIds.includes(item.equipmentId))
      this.form.checkEquipments = [...this.form.checkEquipments, ...newItems]
    },

    // 格式化小数位，返回格式化后的值（字符串）
    formatValue(value, decimal = 2) {
      if (value !== undefined && value !== null && value !== '') {
        try {
          const val = new Decimal(value || 0)
          // 截断而不是四舍五入
          const factor = new Decimal(10).pow(decimal)
          const truncated = val.mul(factor).trunc().div(factor)
          return truncated.toFixed(decimal)
        } catch (e) {
          return (0).toFixed(decimal)
        }
      }
      return value
    },

    // 三列联动计算
    onChangeCell(row, type, decimal = 0) {
      // 当前输入列格式化并更新
      // 如果 输入的数量  大于 row. canCheckQuantity  则提示 输入的数量 不能大于 库存数量
      if (type === 'quantity' && row.quantity > row.canCheckQuantity) {
        this.$message.error('勾稽的数量 不能大于 待勾稽数量')
        this.$set(row, type, row.canCheckQuantity)
      }
      this.$set(row, type, this.formatValue(row[type], decimal))

      // purchaseUnitPrice * quantity = amount，保留两位小数
      const amount = Number(row.purchaseUnitPrice) * Number(row.quantity || 0)
      this.$set(row, 'amount', this.formatValue(amount, 2))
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
            const { checkEquipments } = this.form
            // 判断purchaseEquipments 的 单价\数量\总价是否为空
            const isEmpty = (value) => {
              return value === '' || value === null || value === undefined
            }

            if (checkEquipments.some((item) => isEmpty(item.quantity))) {
              this.$message.error('勾稽清单列表信息不能为空')
              return
            }

            // 发票金额=勾稽总金额
            console.log('发票金额=勾稽总金额', this.form.invoiceAmount, this.form.amount)
            if (this.form.invoiceAmount != this.form.amount) {
              this.$message.error('发票金额与勾稽总金额不一致')
              return
            }
            const query = {
              ...this.form
            }
            // this.checkId ? await purchaseReapply(query) :
            await purchaseCheckCreate(query)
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
      if (!this.checkId) return
      try {
        this.pageLoading = true
        const data = await purchaseCheckDetail({ checkId: this.checkId })
        data.createTime = dayjs(+data.createTime).format('YYYY-MM-DD HH:mm:ss')
        data.invoiceDate = dayjs(+data.invoiceDate).format('YYYY-MM-DD HH:mm:ss')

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
