<!-- 入库单详情 -->
<template>
  <div>
    <div class="app-container" v-loading="pageLoading">
      <!-- 抬头标题 -->
      <el-page-header title="" :content="storeId ? '入库单详情' : '新建入库单'" @back="goBack" />

      <el-divider></el-divider>
      <OrderHeader title="入库单" v-if="orderNo" :orderNo="orderNo" :status="flowStatus" :statusMap="flowStatusMap">
        <template #statusTag> </template>
      </OrderHeader>
      <el-form ref="form" :model="form" :rules="rules" :disabled="disabled" label-width="140px" class="project-form">
        <el-row :gutter="24">
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="退货单编号" prop="storeFormCode">
              <el-input disabled v-model="form.storeFormCode"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="入库人" prop="storePersonName">
              <el-input disabled v-model="form.storePersonName"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="发起日期" prop="createTime">
              <el-input disabled v-model="form.createTime"></el-input>
            </el-form-item>
          </el-col>

          <!-- 供应商 & 退货金额 & 退货数量-->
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
            <el-form-item label="采购单" prop="purchaseFormCode">
              <el-select
                @change="changePurchaseFormCode"
                clearable
                filterable
                v-model="form.purchaseFormCode"
                placeholder="请选择采购单"
              >
                <el-option
                  v-for="item in purchaseFormCodeList"
                  :key="item.purchaseFormCode"
                  :label="item.purchaseFormCode"
                  :value="item.purchaseFormCode"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="采购单金额" prop="purchaseAmount">
              <el-input clearable disabled v-model="form.purchaseAmount" placeholder="0"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="本次入库金额" prop="amount">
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
          <h3 style="mr20">入库货品清单：</h3>
          <!-- <el-button size="small" :disabled="disabled" @click="isShowAddTabsEquipmentDialog = true">
            <i class="el-icon-plus"></i>选择货品</el-button
          > -->
        </div>
        <div>货品总数：{{ purchaseNumberTotal }}</div>
      </div>

      <el-table :data="form.storeEquipments" style="width: 100%" border>
        <!-- <el-table-column prop="purchaseFormCode" label="采购单编号" min-width="180">
          <template slot-scope="{ row }">
            <el-button type="text" @click="handleRequestForm(row)">{{ row.purchaseFormCode }}</el-button>
          </template>
        </el-table-column> -->
        <!-- <el-table-column prop="storeFormCode" label="入库单编号" min-width="120" /> -->
        <!-- <el-table-column prop="storeDate" label="入库日期" min-width="120" :formatter="formatterDateTime" /> -->
        <el-table-column prop="groupName" label="货品类型" min-width="150" show-overflow-tooltip />
        <el-table-column prop="equipmentName" label="货品名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="modelNumber" label="货品型号" min-width="120" show-overflow-tooltip />
        <el-table-column prop="brand" label="货品品牌" min-width="120" align />
        <el-table-column prop="unit" label="单位" min-width="120" />
        <el-table-column prop="purchaseQuantity" label="采购数量" min-width="120" />
        <el-table-column prop="storeQuantity" label="已入库数量" min-width="120" />
        <el-table-column prop="unStoreQuantity" label="待入库数量" min-width="120" />

        <el-table-column prop="quantity" label="本次入库数量" min-width="160">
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
        <el-table-column prop="purchaseUnitPrice" label="单价" min-width="120" />
        <el-table-column prop="amount" label="本次入库金额" min-width="120" />
        <el-table-column prop="serialFlag" label="序列号" min-width="150">
          <template slot-scope="{ row }">
            {{ row.serialFlag ? '是' : '否' }}
          </template>
        </el-table-column>

        <el-table-column prop="serialNumberArr" label="录入序列号" min-width="200">
          <template slot-scope="{ row }">
            <span v-if="row.serialNumberArr && row.serialNumberArr.length === 0">--</span>
            <template v-else>
              <el-popover placement="top-start" width="300" trigger="hover">
                <el-tag :key="tag" class="mr8 mb8" v-for="tag in row.serialNumberArr" :disable-transitions="false">
                  {{ tag }}
                </el-tag>
                <template slot="reference">
                  <el-tag
                    size="mini"
                    :key="tag"
                    class="mr8"
                    v-for="tag in row.serialNumberArr.slice(0, 2)"
                    :disable-transitions="false"
                  >
                    {{ tag }}
                  </el-tag>
                  <span v-if="row.serialNumberArr.length > 2">...</span>
                </template>
              </el-popover>
            </template>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="操作" width="100" fixed="right">
          <template slot-scope="{ row, $index }">
            <el-button
              v-if="row.serialFlag"
              size="small"
              type="text"
              :disabled="disabled"
              @click="openSerialDialog(row, $index)"
            >
              录入
            </el-button>
            <el-button size="small" type="text" :disabled="disabled" @click="handleDelete(row, $index)">删除</el-button>
          </template>
        </el-table-column>
        <!-- <el-table-column prop="address" label="操作" width="100" fixed="right">
          <template slot-scope="{ row, $index }">
            <el-button size="small" type="text" :disabled="disabled" @click="handleDelete(row, $index)">删除</el-button>
          </template>
        </el-table-column> -->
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
    <!-- <EquipmentDialog
      :disabledEquipmentList="form.storeEquipments"
      :isShowDialog.sync="isShowAddTabsEquipmentDialog"
      @success="addEquipmentBack"
      title="选择库存货品"
    /> -->
    <!-- 录入弹窗 -->
    <serial-input-dialog
      v-model="dialogVisible"
      :serial-list.sync="currentSerialList"
      @update:serialList="updateSerialList"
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
  createStockInOrder,
  getStockInOrderDetail,
  approveStockInOrder,
  revokeStockInOrder,
  purchaseUnfinishedList,
  purchaseDetail
} from '@/apis/settlementCenter'
import OrderHeader from '@/views/materialRequestManage/materialRequestForm/components/OrderHeader.vue'
import { purchaseOrderStatusMap, flowStatusMap } from '@/utils/enum'
import dayjs from 'dayjs'
import { formatterDateTime } from '@/utils/util'
import SerialInputDialog from '@/views/inventoryManage/stockInOrderDetail/components/SerialInputDialog.vue'

export default {
  name: 'purchaseReturnDetail',
  components: {
    EquipmentDialog,
    FileUpload,
    FlowTag,
    SerialInputDialog,
    OrderHeader
  },
  data() {
    return {
      dialogVisible: false,
      currentRowIndex: null,
      currentSerialList: [],
      // 状态按钮配置（只根据 flowStatus）
      actionConfig: {
        READY_APPROVE: ['approve', 'revoke'], // 待审核
        REJECT: [], // 已拒绝
        REVOKE: [], // 已撤销
        FINISH: [] // 已完成（禁止操作）
      },
      formatterDateTime,
      isShowAddTabsEquipmentDialog: false,
      purchaseOrderStatusMap,
      flowStatusMap,
      form: {
        storeEquipments: []
      },
      rules: {
        supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
        purchaseFormCode: [{ required: true, message: '采购单不能为空', trigger: 'change' }]
      },

      pageLoading: false,
      disabled: false,
      status: 'FINISH',

      supplierList: [], // 供应商列表,
      purchaseFormCodeList: [] // 采购单列表
    }
  },
  created() {
    this.getSupplierList()
    this.purchaseUnfinishedList()
  },
  mounted() {
    this.storeId ? (this.disabled = true) : (this.disabled = false)
    this.getDetail()
  },
  beforeDestroy() {},
  watch: {
    'form.storeEquipments': {
      handler(newVal, oldVal) {
        setTimeout(() => {
          this.$set(this.form, 'amount', this.amountTotal)
        }, 100)
      },
      deep: true
    }
  },
  computed: {
    flowStatus() {
      return this.form.flowStatus || ''
    },
    orderStatus() {
      return this.form.orderStatus || ''
    },
    // 合同id
    storeId() {
      return this.$route.query.storeId || ''
    },
    orderNo() {
      return this.form.storeFormCode || ''
    },

    // 总金额
    amountTotal() {
      if (this.form.storeEquipments.length === 0) return 0
      const total = this.form.storeEquipments.reduce((total, item) => {
        return total + Number(item.amount) || 0
      }, 0)
      return this.formatValue(total, 2)
    },
    // 总数量
    purchaseNumberTotal() {
      return this.form.storeEquipments.reduce((total, item) => {
        return total + Number(item.quantity) || 0
      }, 0)
    }
  },

  methods: {
    // 详情
    handleRequestForm(row = {}) {
      this.$router.push({
        path: '/purchaseManage/purchaseOrderDetail',
        query: { purchaseId: row.purchaseId || '' }
      })
    },
    changeSupplier(value) {
      const supplier = this.supplierList.find((item) => item.supplierId === value) || {}
      this.form = {
        ...this.form,
        paymentDays: supplier.paymentDays || 0, // 账期
        purchaseFormCode: '',
        storeEquipments: []
      }
      this.purchaseUnfinishedList()
    },
    // 采购单选择改变
    async changePurchaseFormCode(value) {
      try {
        this.pageLoading = true
        const purchaseId = this.purchaseFormCodeList.find((item) => item.purchaseFormCode === value).purchaseId
        const res = await purchaseDetail({ purchaseId })
        res.purchaseEquipments.forEach((item) => {
          // 数据校验，避免 undefined 或 null 导致计算错误
          const quantity = item.quantity || 0
          const unStoreQuantity = item.unStoreQuantity || 0
          const purchaseUnitPrice = item.purchaseUnitPrice || 0

          // 避免直接修改原始对象，先初始化数组
          item.serialNumberArr = []

          // 保留原始采购数量
          item.purchaseQuantity = quantity

          // 使用校验后的数据进行赋值
          item.quantity = unStoreQuantity

          // 安全计算金额，避免 NaN
          item.amount = unStoreQuantity * purchaseUnitPrice
          item.amount = this.formatValue(item.amount, 2)
        })
        const storeEquipments = res.purchaseEquipments.filter((item) => item.unStoreQuantity > 0)

        this.form = {
          ...this.form,
          purchaseAmount: res.totalAmount,
          storeEquipments: storeEquipments
        }
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    // 采购单列表
    async purchaseUnfinishedList() {
      try {
        const res = await purchaseUnfinishedList({ supplierId: this.form.supplierId })
        this.purchaseFormCodeList = res
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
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
        await approveStockInOrder({
          id: this.storeId,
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
        await revokeStockInOrder({
          id: this.storeId,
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
      this.form.storeEquipments.splice(index, 1)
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
      data.serialNumberArr = []
      // 只添加未存在的器材，避免重复
      const existingIds = this.form.storeEquipments.map((item) => item.equipmentId)
      const newItems = data.filter((item) => !existingIds.includes(item.equipmentId))
      this.form.storeEquipments = [...this.form.storeEquipments, ...newItems]
    },

    // 格式化小数位，返回格式化后的值（字符串）
    formatValue(value, decimal) {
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
      // 如果 输入的数量  大于 row. canUsedQuantity  则提示 输入的数量 不能大于 库存数量
      if (type === 'quantity' && row.quantity > row.unStoreQuantity) {
        this.$message.error('入库的数量 不能大于 待入库数量')
        this.$set(row, type, row.unStoreQuantity)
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
            const { storeEquipments } = this.form
            // 判断purchaseEquipments 的 单价\数量\总价是否为空
            const isEmpty = (value) => {
              return value === '' || value === null || value === undefined
            }

            if (
              storeEquipments.some(
                (item) => isEmpty(item.amount) || isEmpty(item.quantity) || isEmpty(item.purchaseUnitPrice)
              )
            ) {
              this.$message.error('列表信息不能为空')
              return
            }

            // 判断  storeEquipments 的  serialFlag 为 true 时， serialNumberArr 是否为空
            if (storeEquipments.some((item) => item.serialFlag && item.serialNumberArr.length === 0)) {
              this.$message.error('请输入设备的序列号')
              return
            }
            //  serialNumberArr 的长度是否等于 quantity
            if (storeEquipments.some((item) => item.serialFlag && item.serialNumberArr.length != item.quantity)) {
              this.$message.error('设备的序列号的个数与输入的数量不一致')
              return
            }

            // 判断  storeEquipments 的  serialFlag 为 true 时， serialNumberArr 是否为空
            if (storeEquipments.some((item) => item.unStoreQuantity < item.quantity)) {
              this.$message.error('入库的数量 不能大于 待入库数量')
              return
            }
            const query = {
              ...this.form
            }
            await createStockInOrder(query)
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
      if (!this.storeId) return
      try {
        this.pageLoading = true
        const data = await getStockInOrderDetail({ storeId: this.storeId })
        data.createTime = dayjs(+data.createTime).format('YYYY-MM-DD HH:mm:ss')

        data.attachmentFiles.forEach((item) => {
          item.name = item.fileName
        })

        this.form = JSON.parse(JSON.stringify(data))
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },

    // 打开
    openSerialDialog(row, index) {
      this.currentRowIndex = index
      this.currentSerialList = [...(row.serialNumberArr || [])]
      this.dialogVisible = true
    },
    updateSerialList(list) {
      if (this.currentRowIndex !== null) {
        this.$set(this.form.storeEquipments[this.currentRowIndex], 'serialNumberArr', [...list])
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
