<!-- 采购单详情 -->
<template>
  <div>
    <div class="app-container" v-loading="pageLoading">
      <!-- 抬头标题 -->
      <el-page-header title="" :content="purchaseId ? '采购单详情' : '新建采购单'" @back="goBack" />

      <el-divider></el-divider>
      <OrderHeader
        title="采购单"
        v-if="orderNo"
        :orderNo="orderNo"
        :status="flowStatus"
        :statusMap="purchaseOrderStatusMap"
      >
        <template #statusTag>
          订单状态:<FlowTag :status="orderStatus" :typeList="productionPurchaseOrderStatusMap" />
        </template>
      </OrderHeader>
      <el-form ref="form" :model="form" :rules="rules" :disabled="disabled" label-width="140px" class="project-form">
        <el-row :gutter="24">
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="采购单编号" prop="purchaseFormCode">
              <el-input disabled v-model="form.purchaseFormCode"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="orderNo">
            <el-form-item label="发起时间" prop="createTime">
              <el-input disabled v-model="form.createTime"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="采购金额" prop="totalAmount">
              <el-input disabled v-model="form.totalAmount" placeholder="0"></el-input>
            </el-form-item>
          </el-col>

          <!-- 供应商 & 联系人 & 联系电话-->
          <el-col :span="8">
            <el-form-item label="供应商" prop="supplierId	">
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
            <el-form-item label="联系人" prop="supplierContact">
              <el-input clearable disabled v-model="form.supplierContact" placeholder="请输入联系人"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系电话" prop="supplierTel">
              <el-input clearable disabled v-model="form.supplierTel" placeholder="请输入联系电话"></el-input>
            </el-form-item>
          </el-col>

          <!-- 收货人 & 收货电话 & 收货地址-->
          <el-col :span="8">
            <el-form-item label="收货人" prop="receiver">
              <el-input clearable v-model="form.receiver" placeholder="请输入收货人"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="收货电话" prop="receiverPhone">
              <el-input clearable v-model="form.receiverPhone" placeholder="请输入收货电话"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="收货地址" prop="address">
              <el-input clearable v-model="form.address" placeholder="请输入收货地址"></el-input>
            </el-form-item>
          </el-col>

          <!-- 采购模式 & 申请单 & 申请人-->
          <el-col :span="8">
            <el-form-item label="采购模式" prop="purchaseMode">
              <el-select
                @change="changePurchaseMode"
                filterable
                clearable
                v-model="form.purchaseMode"
                placeholder="请选择采购模式"
              >
                <el-option label="仓库领取" value="仓库领取" />
                <el-option label="现场领取" value="现场领取" />
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 仓库 -->
          <el-col v-if="form.purchaseMode == '仓库领取'" :span="8">
            <el-form-item label="仓库" prop="warehouseId">
              <el-select clearable filterable v-model="form.warehouseId" placeholder="请选择仓库">
                <el-option
                  v-for="item in warehouseList"
                  :key="item.warehouseId"
                  :label="item.warehouseName"
                  :value="item.warehouseId"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="form.purchaseMode != '仓库领取'">
            <el-form-item label="申领单编号" prop="applyFormCode">
              <el-select
                @change="changeApplyFormCode"
                clearable
                filterable
                v-model="form.applyFormCode"
                placeholder="请选择申领单编号"
              >
                <el-option
                  v-for="item in quipmentApplyOrderList"
                  :key="item.orderNo"
                  :label="item.orderNo"
                  :value="item.orderNo"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="8" v-if="orderNo">
            <el-form-item label="申请人" prop="purchasePersonName">
              <el-input clearable v-model="form.purchasePersonName" placeholder="请输入申请人"></el-input>
            </el-form-item>
          </el-col>
          <!-- 采购类别 & 税率 & 供应商账期-->
          <el-col :span="8">
            <el-form-item label="采购类别" prop="purchaseType">
              <el-select clearable filterable v-model="form.purchaseType" placeholder="请选择采购类别">
                <el-option v-for="item in purchaseType" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="税率" prop="taxRate">
              <el-input type="number" clearable v-model.trim.number="form.taxRate" placeholder="请输入税率">
                <template slot="append">%</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="供应商账期" prop="paymentDays">
              <el-input
                disabled
                type="number"
                clearable
                v-model.trim.number="form.paymentDays"
                placeholder="请输入供应商账期"
              ></el-input>
            </el-form-item>
          </el-col>
          <!--  合同编号 -->
          <el-col :span="8">
            <el-form-item label="采购合同编号" prop="contractCode">
              <el-input clearable v-model="form.contractCode" placeholder="请输入采购合同编号"></el-input>
              <!-- <el-select
                filterable
                clearable
                v-model="form.contractCode"
                placeholder="请选择采购合同编号"
                class="full-width"
              >
                <el-option
                  :label="item.contractName + ':' + item.contractCode"
                  :value="item.contractCode"
                  v-for="item in contractList"
                  :key="item.contractCode"
                />
              </el-select> -->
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
          <h3 style="mr20">采购清单列表：</h3>
          <el-button
            size="small"
            :disabled="form.purchaseMode != '仓库领取' || disabled"
            @click="isShowAddTabsEquipmentDialog = true"
          >
            <i class="el-icon-plus"></i>选择货品</el-button
          >
        </div>
        <div>货品总数：{{ purchaseNumberTotal }}</div>
      </div>

      <el-table :data="form.purchaseEquipments" style="width: 100%" border>
        <el-table-column prop="groupName" label="货品类型" min-width="150" />
        <el-table-column prop="equipmentName" label="货品名称" min-width="120" />
        <el-table-column prop="modelNumber" label="货品型号" min-width="120" />
        <el-table-column prop="brand" label="货品品牌" min-width="120" />
        <el-table-column prop="unit" label="单位" min-width="120" />
        <el-table-column
          v-if="form.purchaseMode != '仓库领取'"
          prop="readyAssignQuantity"
          label="待分配数量"
          min-width="120"
          :formatter="formatter"
          show-overflow-tooltip
        />
        <el-table-column prop="name" label="采购数量" min-width="160">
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
        <el-table-column prop="storeQuantity" label="已入库数量" min-width="120" :formatter="formatter" />
        <el-table-column prop="unStoreQuantity" label="待入库数量" min-width="120" :formatter="formatter" />

        <el-table-column prop="name" label="采购单价" min-width="160">
          <template slot-scope="{ row }">
            <el-input
              :disabled="disabled"
              size="small"
              @blur="onChangeCell(row, 'purchaseUnitPrice', 8)"
              type="number"
              v-model.trim.number="row.purchaseUnitPrice"
            />
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="总价" min-width="160">
          <!-- <template slot-scope="{ row }">
            <el-input
              :disabled="disabled"
              size="small"
              @blur="onChangeCell(row, 'amount', 2)"
              type="number"
              v-model.trim.number="row.amount"
            />
          </template> -->
        </el-table-column>
        <el-table-column prop="serialFlag" label="序列号" min-width="150">
          <template slot-scope="{ row }">
            {{ row.serialFlag ? '是' : '否' }}
          </template>
        </el-table-column>
        <el-table-column prop="memo" label="备注" min-width="120" :formatter="formatter" />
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
    <add-tabs-equipment-dialog
      :disabledEquipmentList="form.purchaseEquipments"
      :isShowDialog.sync="isShowAddTabsEquipmentDialog"
      @success="addEquipmentBack"
      :queryTypeFlag="true"
      title="选择货品"
    />
  </div>
</template>

<script>
import { formatter } from '@/utils/util'

import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
import AddTabsEquipmentDialog from '@/views/eventOrder/order/audit/addTabsEquipmentDialog.vue'
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'
import {
  supplierList,
  contractList,
  purchaseCreate,
  purchaseReapply,
  purchaseDetail,
  purchaseCancel,
  purchaseApprove,
  purchaseRevoke,
  warehouseList,
  equipmentApplyOrderPage,
  equipmentApplyOrderDetail
} from '@/apis/settlementCenter'
import OrderHeader from '@/views/materialRequestManage/materialRequestForm/components/OrderHeader.vue'
import { purchaseOrderStatusMap, productionPurchaseOrderStatusMap } from '@/utils/enum'
import dayjs from 'dayjs'

export default {
  name: 'purchaseOrderDetail',
  components: {
    AddTabsEquipmentDialog,
    FileUpload,
    FlowTag,

    OrderHeader
  },
  data() {
    return {
      formatter,
      // 状态按钮配置
      actionConfig: {
        READY_APPROVE: {
          // 待审核 'cancel', 'edit'
          NOT_EFFECT: ['approve', 'revoke']
        },
        REJECT: {
          // 拒绝
          NOT_EFFECT: ['restart']
        },
        REVOKE: {
          // 撤销
          NOT_EFFECT: ['restart']
        },
        FINISH: {
          // 已完成
          NOT_STOCK: ['cancel'], // 未入库可取消采购/修改订单
          PART_STOCK: [], // 禁止操作
          ALL_STOCK: [] // 禁止操作
        },
        CANCEL: {
          // 已取消
          NOT_EFFECT: ['restart'], // 已取消可重新发起
          PART_STOCK: ['restart'], // 已取消可重新发起
          ALL_STOCK: ['restart'] // 已取消可重新发起
        }
      },

      isShowAddTabsEquipmentDialog: false,
      purchaseOrderStatusMap,
      productionPurchaseOrderStatusMap,
      form: {
        purchaseEquipments: [],
        purchaseMode: '现场领取'
      },
      rules: {
        supplierId: [{ required: true, message: '请选择供应商', trigger: 'blur' }],
        receiver: [{ required: true, message: '请选择收货人', trigger: 'blur' }],
        receiverPhone: [{ required: true, message: '请输入收货人电话', trigger: 'blur' }],
        address: [{ required: true, message: '请输入收货地址', trigger: 'blur' }],
        purchaseMode: [{ required: true, message: '请选择采购方式', trigger: 'change' }],
        applyFormCode: [{ required: true, message: '请选择申领单编号', trigger: 'change' }],
        warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
        purchaseType: [{ required: true, message: '请选择采购类型', trigger: 'change' }],
        taxRate: [{ required: true, message: '请选择税率', trigger: 'blur' }],
        paymentDays: [{ required: true, message: '请选择供应商账期', trigger: 'blur' }],
        totalAmount: [{ required: true, message: '请输入总金额', trigger: 'blur' }]
      },

      pageLoading: false,
      disabled: false,

      supplierList: [], // 供应商列表,
      contractList: [], // 合同列表
      purchaseType: [
        {
          label: '安防',
          value: '安防'
        },
        {
          label: '物联网',
          value: '物联网'
        },
        {
          label: '对外合作',
          value: '对外合作'
        },
        {
          label: '其他',
          value: '其他'
        }
      ],
      warehouseList: [], // 仓库列表
      quipmentApplyOrderList: [] // 申领单列表
    }
  },
  created() {
    this.getSupplierList()
    this.getContractList()
    this.getWarehouseList()
    this.getquipmentApplyOrderList()
  },
  mounted() {
    this.purchaseId ? (this.disabled = true) : (this.disabled = false)
    this.getDetail()
  },
  beforeDestroy() {
    // 组件销毁时移除sessionStorage中的数据
    console.log('组件销毁时移除sessionStorage中的数据')
    sessionStorage.removeItem('purchaseEquipments')
    sessionStorage.removeItem('purchaseCreateForm')
  },
  watch: {
    source: {
      immediate: true,

      handler(newVal, oldVal) {
        if (!newVal) return
        const purchaseMode = this.sourceFrom == 'materialRequestDetail' ? '现场领取' : '仓库领取'
        this.$set(this.form, 'purchaseMode', purchaseMode)

        // 获取采购设备数据
        let purchaseEquipments = []
        try {
          const equipmentsStr = sessionStorage.getItem('purchaseEquipments')
          purchaseEquipments = equipmentsStr ? JSON.parse(equipmentsStr) : []
        } catch (e) {
          console.warn('Failed to parse purchaseEquipments from sessionStorage:', e)
          purchaseEquipments = []
        }
        this.$set(this.form, 'purchaseEquipments', purchaseEquipments)

        // 获取采购表单数据
        let purchaseCreateForm = {}
        try {
          const formStr = sessionStorage.getItem('purchaseCreateForm')
          purchaseCreateForm = formStr ? JSON.parse(formStr) : {}
        } catch (e) {
          console.warn('Failed to parse purchaseCreateForm from sessionStorage:', e)
          purchaseCreateForm = {}
        }
        this.form = { ...this.form, ...purchaseCreateForm }
      }
    },
    'form.purchaseEquipments': {
      handler(newVal, oldVal) {
        this.$set(this.form, 'totalAmount', this.amountTotal)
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
    purchaseId() {
      return this.$route.query.purchaseId || ''
    },
    orderNo() {
      return this.form.purchaseFormCode || ''
    },
    // 采购来源
    source() {
      return this.$route.query.source ? true : false
    },
    sourceFrom() {
      return this.$route.query.source || ''
    },
    // 采购金额
    amountTotal() {
      const total = this.form.purchaseEquipments.reduce((total, item) => {
        return total + Number(item.amount) || 0
      }, 0)
      const factor = Math.pow(10, 2)
      const truncated = Math.trunc(total * factor) / factor
      return truncated
    },
    // 采购数量
    purchaseNumberTotal() {
      return this.form.purchaseEquipments.reduce((total, item) => {
        return total + Number(item.quantity) || 0
      }, 0)
    }
  },

  methods: {
    changePurchaseMode() {
      this.form = {
        ...this.form,
        purchaseEquipments: [],
        warehouseId: '',
        applyFormCode: ''
      }
      //清除表单验证信息
      this.$nextTick(() => {
        this.$refs.form.clearValidate()
      })
    },
    // 申领单编号改变
    async changeApplyFormCode(value) {
      if (!value) return
      this.form = { ...this.form, equipmentContents: [] } // 清空表单
      try {
        const { equipmentContents = [] } = await equipmentApplyOrderDetail({
          orderNo: value
        })
        equipmentContents.forEach((item) => {
          item.auxiliaryEquipmentId = item.equipmentTypeId
          item.cooperateDataFlag = false
          item.amount = ''
          item.purchaseUnitPrice = ''
          item.quantity = item.readyAssignQuantity || ''
        })
        const equipmentContentsfilterList = equipmentContents.filter((item) => item.readyAssignQuantity > 0)
        this.$set(this.form, 'purchaseEquipments', equipmentContentsfilterList)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 申领单列表
    async getquipmentApplyOrderList() {
      try {
        const { result } = await equipmentApplyOrderPage({
          flowStatus: 'IN_APPLY',
          pageNo: 1,
          pageSize: 100
        })
        this.quipmentApplyOrderList = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 仓库列表
    async getWarehouseList() {
      try {
        const { result } = await warehouseList({ includeChildAll: true })
        this.warehouseList = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    getAvailableActions(flowStatus, orderStatus) {
      // 新增时（两个状态都为空） -> 只显示提交
      if (!flowStatus && !orderStatus) {
        return ['submit']
      }
      return (this.actionConfig[flowStatus] && this.actionConfig[flowStatus][orderStatus]) || []
    },
    // 判断某个按钮是否显示
    isShowBtn(btnKey) {
      const actions = this.getAvailableActions(this.flowStatus, this.orderStatus)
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
        await purchaseApprove({
          id: this.purchaseId,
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
    // 取消
    async handleCancel() {
      const memo = await this.$esPrompt({
        content: `是否取消？`,
        title: '提示',
        inputName: '',
        rules: { value: [{ required: false, message: '取消原因不能为空', trigger: 'blur' }] },
        maxlength: 120,
        labelWidth: '0px',
        inputType: 'textarea',
        placeholder: '请输入取消原因',
        isShowCustomizeTitle: true
      })
      try {
        this.pageLoading = true
        await purchaseCancel({
          id: this.purchaseId,
          memo
        })
        this.$message.success('取消成功')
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
        await purchaseRevoke({
          id: this.purchaseId,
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
      this.form.purchaseEquipments.splice(index, 1)
    },
    changeSupplier(id) {
      const supplier = this.supplierList.find((item) => item.supplierId === id) || {}
      this.form = {
        ...this.form,
        taxRate: supplier.taxRate || '', // 税率
        supplierContact: supplier.contact || '', // 供应商联系人
        supplierTel: supplier.tel || '', // 供应商电话
        paymentDays: supplier.paymentDays || 0 // 供应商账期
      }
    },
    // 获取合同列表
    async getContractList() {
      try {
        const data = await contractList()
        this.contractList = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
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
        item.equipmentTypeId = item.auxiliaryEquipmentId
      })
      const list = Array.isArray(data) ? data : [data]

      // 用 Map 保存本次新选择的
      const newMap = new Map(list.map((item) => [item.equipmentTypeId, item]))

      // 遍历旧数据，保留用户输入过的数据（如 applyNum）
      const merged = []

      this.form.purchaseEquipments.forEach((oldItem) => {
        if (newMap.has(oldItem.equipmentTypeId)) {
          const newItem = newMap.get(oldItem.equipmentTypeId)

          // 把旧的输入字段合并到新的数据上（例如申领数量 applyNum）
          merged.push({
            ...newItem,
            amount: oldItem.amount || newItem.amount || '',
            purchaseUnitPrice: oldItem.purchaseUnitPrice || newItem.purchaseUnitPrice || '',
            quantity: oldItem.quantity || newItem.quantity || ''
          })

          // 用过的移掉，避免重复
          newMap.delete(oldItem.equipmentTypeId)
        }
      })

      // 剩下的就是新增的，直接 push
      newMap.forEach((item) => {
        merged.push({
          ...item,
          amount: '',
          purchaseUnitPrice: '',
          quantity: ''
        })
      })

      // 最终结果：只保留新选择的 + 用户输入不丢失
      this.form.purchaseEquipments = merged
    },

    // 格式化小数位，price/total 存字符串，quantity 存数字
    formatValue(row, key, decimal) {
      if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
        let val = Number(row[key])
        if (isNaN(val)) val = 0

        const factor = Math.pow(10, decimal)
        const truncated = Math.trunc(val * factor) / factor

        // 存入 Number 类型
        this.$set(row, key, truncated.toFixed(decimal))
      }
    },

    // 三列联动计算
    onChangeCell(row, type, decimal = 0) {
      if (row.readyAssignQuantity && row.quantity > row.readyAssignQuantity) {
        this.$message.warning('分配数量不能大于待分配数量')
        this.$set(row, 'quantity', row.readyAssignQuantity)
      }
      if (row.purchaseUnitPrice !== undefined && row.quantity !== undefined) {
        row.amount = (row.purchaseUnitPrice * row.quantity).toFixed(2)
        this.formatValue(row, 'amount', 2)
      }
      // 最后统一格式化各列
      this.formatValue(row, type, decimal)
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
            const { purchaseEquipments } = this.form
            // 判断purchaseEquipments 的 单价\数量\总价是否为空
            const isEmpty = (value) => {
              return value === '' || value === null || value === undefined
            }

            if (
              purchaseEquipments.some(
                (item) => isEmpty(item.amount) || isEmpty(item.quantity) || isEmpty(item.purchaseUnitPrice)
              )
            ) {
              this.$message.error('申领清单列表信息不能为空')
              return
            }

            if (
              this.form.purchaseMode == '现场领取' &&
              purchaseEquipments.some(
                (item) =>
                  item.readyAssignQuantity !== null &&
                  item.readyAssignQuantity !== undefined &&
                  item.quantity > item.readyAssignQuantity
              )
            ) {
              this.$message.warning('分配数量不能大于待分配数量')
              return
            }

            const query = {
              ...this.form
            }
            this.purchaseId ? await purchaseReapply(query) : await purchaseCreate(query)
            this.$message.success(`${this.purchaseId ? '重新发起' : '新增'}成功！`)
            this.goBack()
            // this.$perHistory.push({ key: this.$pathKeys.BusinessCenterContractList })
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
      if (!this.purchaseId) return
      try {
        this.pageLoading = true
        const data = await purchaseDetail({ purchaseId: this.purchaseId })
        data.createTime = dayjs(+data.createTime).format('YYYY-MM-DD HH:mm:ss')
        data.purchaseEquipments.forEach((item) => {
          item.auxiliaryEquipmentId = item.equipmentTypeId
          item.cooperateDataFlag = false
        })
        data.attachmentFiles.forEach((item) => {
          item.name = item.fileName
        })

        this.form = JSON.parse(JSON.stringify(data))
        console.log(this.form)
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
