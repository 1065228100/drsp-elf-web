<!-- 管理-申领单详情 -->
<template>
  <div v-loading="pageLoading">
    <div class="app-container">
      <!-- 抬头标题 -->
      <el-page-header title="" :content="orderNo ? '申领单详情' : '新建货品申领单'" @back="goBack" />

      <el-divider></el-divider>
      <OrderHeader title="货品申领单" v-if="orderNo" :orderNo="orderNo" :status="status" :statusMap="flowStatusMap">
        <template #actions>
          <!-- <el-button size="small" type="primary" @click="handleExport">导出</el-button> -->
        </template>
      </OrderHeader>
      <el-form ref="form" :model="form" :rules="rules" :disabled="true" label-width="140px" class="project-form">
        <!-- 申领单号 & 申领人 & 申领时间-->
        <el-row :gutter="24" v-if="orderNo">
          <el-col :span="8">
            <el-form-item label="申领单号" prop="orderNo">
              <el-input clearable disabled v-model="form.orderNo"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="申领人" prop="creatorName">
              <el-input clearable disabled v-model="form.creatorName"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="申领时间" disabled prop="createTimeDesc">
              <el-input clearable disabled v-model="form.createTimeDesc"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 申领仓库 & 申领类型 & 期望到货日期-->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="申领仓库" prop="warehouseId">
              <el-select clearable filterable v-model="form.warehouseId" placeholder="请选择申领仓库">
                <el-option
                  v-for="item in warehouseList"
                  :key="item.warehouseId"
                  :label="item.warehouseName"
                  :value="item.warehouseId"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="申领类型" prop="flowType">
              <el-select clearable filterable v-model="form.flowType" placeholder="请选择申领类型">
                <el-option v-for="item in flowTypeList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="期望到货日期" prop="expectedDate">
              <el-date-picker
                v-model="form.expectedDate"
                type="date"
                placeholder="期望到货日期"
                value-format="yyyy-MM-dd"
                class="full-width"
              ></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 收货人 & 收货人电话 & 收货地址-->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="收货人" prop="receiver">
              <el-input clearable v-model="form.receiver" placeholder="请输入收货人"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="收货人电话" prop="receiverPhone">
              <el-input clearable v-model="form.receiverPhone" placeholder="请输入收货人电话"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="收货地址" prop="address">
              <el-input clearable v-model="form.address" placeholder="请输入收货地址"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 领用备注 -->
        <el-form-item label="领用备注">
          <el-input
            type="textarea"
            :rows="3"
            v-model="form.memo"
            placeholder="请输入领用备注"
            class="full-width"
          ></el-input>
        </el-form-item>
      </el-form>

      <div class="flex-space-between mb14">
        <div class="flex-start">
          <h3 style="mr20">申领清单列表：</h3>
          <!-- <el-button size="small" :disabled="false" @click="isShowAddTabsEquipmentDialog = true">
            <i class="el-icon-plus"></i>选择货品</el-button
          > -->
        </div>
        <div>货品总数：{{ allpyTotal }}</div>
      </div>

      <el-table :data="form.equipmentContents" @selection-change="handleSelectionChange" style="width: 100%" border>
        <el-table-column type="selection" width="55" :selectable="checkSelectable" fixed="left" />
        <el-table-column prop="groupName" label="货品类型" min-width="120" show-overflow-tooltip />
        <el-table-column prop="equipmentName" label="货品名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="modelNumber" label="货品型号" min-width="120" show-overflow-tooltip />
        <el-table-column prop="brand" label="货品品牌" min-width="120" show-overflow-tooltip />
        <el-table-column prop="unit" label="单位" min-width="120" show-overflow-tooltip />
        <el-table-column prop="applyQuantity" label="申领数量" min-width="160" show-overflow-tooltip> </el-table-column>
        <el-table-column
          prop="readyAssignQuantity"
          label="待分配数量"
          min-width="120"
          :formatter="formatter"
          show-overflow-tooltip
        />
        <el-table-column
          prop="assignQuantity"
          label="分配数量"
          :formatter="formatter"
          min-width="150"
          show-overflow-tooltip
        />
        <el-table-column
          prop="canUsedQuantity"
          label="可分配数量"
          :formatter="formatter"
          min-width="150"
          show-overflow-tooltip
        />
        <el-table-column
          prop="stockQuantity"
          label="库存数量"
          :formatter="formatter"
          show-overflow-tooltip
          min-width="150"
        />
        <el-table-column prop="name" label="序列号" min-width="120">
          <template slot-scope="{ row }">{{ row.serialFlag ? '是' : '否' }}</template>
        </el-table-column>
        <!-- <el-table-column prop="name" label="缩略图" min-width="120">
          <template slot-scope="{ row }">
            <el-button type="text" v-if="row.previewUrl" @click="handlePreview(row)">预览</el-button>
            <span v-else>--</span>
          </template>
        </el-table-column> -->
        <!-- <el-table-column prop="address" label="操作" width="100" fixed="right">
          <template slot-scope="{ row }">
            <el-button size="small" type="text" :disabled="disabled">删除</el-button>
          </template>
        </el-table-column> -->
      </el-table>
      <!-- 按钮 -->
      <!-- <div class="form-buttons">
        <el-button @click="goBack" class="cancel-btn">取消</el-button>
        <el-button type="primary" v-if="disabled" v-hasPermission="'edit'" @click="disabled = false" class="confirm-btn"
          >编辑</el-button
        >
        <el-button type="primary" v-if="!disabled" @click="submitForm" class="confirm-btn">提交</el-button>
      </div> -->
    </div>

    <!-- 分配发货详情 -->
    <div class="app-container mt20 mb20">
      <div class="flex-space-between mb14">
        <div class="flex-start">
          <h3 style="mr20">分配发货详情：</h3>
        </div>
        <div>货品总数：{{ equipmentReceiveOrderTotal }}</div>
      </div>
      <el-table :data="equipmentReceiveOrderList" style="width: 100%" border>
        <el-table-column type="index" label="序号" width="120" />
        <el-table-column prop="orderNo" label="领料单号" width="160">
          <template slot-scope="scope">
            <el-button type="text" @click="handlRequestForm(scope.row)">{{ scope.row.orderNo || '--' }}</el-button>
          </template>
        </el-table-column>

        <el-table-column prop="providerName" label="所属服务站" min-width="150" :formatter="formatter" />
        <!-- 状态 -->
        <el-table-column label="状态" min-width="100">
          <template slot-scope="scope">
            <FlowTag :status="scope.row.flowStatus" :typeList="flowStatusMap" />
          </template>
        </el-table-column>
        <!-- <el-table-column prop="equipmentQuantity" label="货品数量" min-width="150" :formatter="formatter" /> -->
        <el-table-column prop="createTimeDesc" label="申领时间" min-width="200" :formatter="formatter" />
        <el-table-column prop="flowTypeDesc" label="领料方式" min-width="150" :formatter="formatter" />
        <el-table-column prop="assignTotalQuantity" label="分配数量" min-width="150" :formatter="formatter" />
        <!-- <el-table-column prop="assignTotalQuantity" label="出库数量" min-width="150" :formatter="formatter" /> -->
        <el-table-column prop="assignUserName" label="分配人" min-width="150" :formatter="formatter" />
        <el-table-column prop="assignTimeDesc" label="分配时间" min-width="200" :formatter="formatter" />
        <el-table-column prop="assignMemo" label="分配备注" min-width="150" :formatter="formatter" />
        <el-table-column prop="receiver" label="收货人" min-width="150" :formatter="formatter" />
        <el-table-column prop="receiverPhone" label="收货人电话" min-width="150" :formatter="formatter" />
        <el-table-column prop="address" label="收货地址" min-width="150" show-overflow-tooltip :formatter="formatter" />
        <el-table-column label="操作" width="100" fixed="right">
          <template slot-scope="{ row }">
            <el-button size="small" type="text" @click="handlRequestForm(row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 按钮 -->
      <div class="form-buttons">
        <el-button @click="goBack" class="confirm-btn">返回</el-button>
        <template v-if="status == 'IN_APPLY'">
          <template v-if="!isShowFinishButton">
            <el-button @click="generatePickOrder" type="primary" class="confirm-btn">生成领料单</el-button>
            <el-button @click="generatePurchaseOrder" type="primary" class="confirm-btn">生成采购单</el-button>
            <el-button
              type="danger"
              v-if="equipmentReceiveOrderList.length == 0"
              @click="applyOrderBack"
              class="confirm-btn"
              >退回</el-button
            >
          </template>
          <!-- 完成 -->
          <el-button type="success" v-if="isShowFinishButton" @click="applyOrderFinish" class="confirm-btn"
            >完成</el-button
          >
        </template>
      </div>
    </div>
    <!-- 新库存器材选择添加弹窗 -->
    <!-- <add-tabs-equipment-dialog
      :disabledEquipmentList="form.equipmentContents"
      :isShowDialog.sync="isShowAddTabsEquipmentDialog"
      @success="addEquipmentBack"
      title="选择货品"
    /> -->
    <!-- 领料单弹窗 -->
    <material-pick-confirm-dialog
      ref="materialPickConfirmDialogRef"
      :visible.sync="isShowMaterialPickConfirmDialog"
      @success="pickSuccess"
      :form="form"
      :tableData.sync="multipleSelection"
    />
    <!-- 图片预览 -->
    <el-image-viewer v-if="showViewer" :on-close="() => (showViewer = false)" :url-list="showImgList" />
  </div>
</template>

<script>
import AddTabsEquipmentDialog from '@/views/eventOrder/order/audit/addTabsEquipmentDialog.vue'
import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
import dayjs from 'dayjs'

import {
  equipmentApplyOrderCreate,
  equipmentApplyOrderModify,
  equipmentReceiveOrderList,
  warehouseList,
  equipmentApplyOrderDetail,
  equipmentApplyOrderBack,
  equipmentApplyOrderFinish
} from '@/apis/settlementCenter'
import OrderHeader from '@/views/materialRequestManage/materialRequestForm/components/OrderHeader.vue'
import { flowStatusMap } from '@/utils/enum'
import { formatter } from '@/utils/util.js'
import MaterialPickConfirmDialog from './components/MaterialPickConfirmDialog.vue'
export default {
  name: 'materialRequestDetail',
  components: {
    AddTabsEquipmentDialog,
    OrderHeader,
    MaterialPickConfirmDialog,
    FlowTag,
    'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
  },
  data() {
    return {
      dayjs,
      formatter,
      isShowAddTabsEquipmentDialog: false,
      flowStatusMap,
      form: {
        contractName: '',
        informationCode: '',

        equipmentContents: []
      },
      rules: {
        warehouseId: [{ required: true, message: '请选择申领仓库', trigger: 'change' }],
        flowType: [{ required: true, message: '请选择申领类型', trigger: 'change' }],
        expectedDate: [{ required: true, message: '请选择预计日期', trigger: 'change' }],
        receiver: [{ required: true, message: '请选择收货人', trigger: 'change' }],
        receiverPhone: [{ required: true, message: '请选择收货人电话', trigger: 'change' }],
        address: [{ required: true, message: '请选择收货地址', trigger: 'blur' }]
      },
      flowTypeList: [
        {
          label: '维修申领',
          value: 'REPAIR_APPLY'
        },
        {
          label: '工程申领',
          value: 'ENGINEERING_APPLY'
        },
        {
          label: '备货申领',
          value: 'STOCK_APPLY'
        }
      ],
      pageLoading: false,
      disabled: false,
      tableData: [],
      warehouseList: [], // 仓库列表
      showImgList: [],
      showViewer: false,
      equipmentReceiveOrderList: [], // 设备领用列表
      multipleSelection: [], // 选中行
      isShowMaterialPickConfirmDialog: false
    }
  },
  created() {
    this.getWarehouseList()
  },
  mounted() {
    this.orderNo ? (this.disabled = true) : (this.disabled = false)
    this.getDetail()
    this.getEquipmentReceiveOrderList()
  },
  computed: {
    // 展示完工按钮
    isShowFinishButton() {
      //
      const allAssigned = this.form.equipmentContents.every(({ readyAssignQuantity }) => readyAssignQuantity <= 0)

      const allFinished = this.equipmentReceiveOrderList.every(({ flowStatus }) => flowStatus === 'FINISH')

      return allAssigned && allFinished
    },
    status() {
      return this.form.flowStatus || ''
    },
    orderNo() {
      return this.$route.query.orderNo || ''
    },
    allpyTotal() {
      return this.form.equipmentContents.reduce((total, item) => {
        return total + item.applyQuantity || 0
      }, 0)
    },
    equipmentReceiveOrderTotal() {
      return this.equipmentReceiveOrderList.reduce((total, item) => {
        return total + item.assignTotalQuantity || 0
      }, 0)
    }
  },

  methods: {
    // 领用单提交
    async applyOrderFinish() {
      const memo = await this.$esPrompt({
        content: `是否完成申领单？`,
        title: '提示',
        inputName: '',
        rules: { value: [{ required: false, message: '完成原因不能为空', trigger: 'blur' }] },
        maxlength: 120,
        labelWidth: '0px',
        inputType: 'textarea',
        placeholder: '请输入完成原因',
        isShowCustomizeTitle: true
      })
      try {
        await equipmentApplyOrderFinish({ orderNo: this.orderNo, memo })
        this.goBack()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async applyOrderBack() {
      const memo = await this.$esPrompt({
        content: `是否退回申领单？`,
        title: '提示',
        inputName: '',
        rules: { value: [{ required: false, message: '退回原因不能为空', trigger: 'blur' }] },
        maxlength: 120,
        labelWidth: '0px',
        inputType: 'textarea',
        placeholder: '请输入原因',
        isShowCustomizeTitle: true
      })
      try {
        await equipmentApplyOrderBack({
          orderNo: this.orderNo,
          memo
        })
        this.goBack()
      } catch (error) {}
    },
    async generatePurchaseOrder() {
      if (this.multipleSelection.length === 0) {
        this.$message.error('请选择要生成采购单的任务')
        return
      }
      const purchaseCreateForm = {
        receiver: this.form.receiver,
        receiverPhone: this.form.receiverPhone,
        address: this.form.address,
        applyFormCode: this.form.orderNo
      }
      const purchaseEquipments = this.multipleSelection
        .filter((item) => item.readyAssignQuantity > 0)
        .map((item) => {
          return {
            ...item,
            auxiliaryEquipmentId: item.equipmentTypeId,
            cooperateDataFlag: false,
            amount: 0,
            purchaseUnitPrice: 0,
            purchaseNumber: 1,
            quantity: item.readyAssignQuantity
          }
        })
      await this.$esConfirm({ content: `确定生成采购单？` })
      // 存入sessionStorage
      sessionStorage.setItem('purchaseEquipments', JSON.stringify(purchaseEquipments))
      sessionStorage.setItem('purchaseCreateForm', JSON.stringify(purchaseCreateForm))
      this.goToGenerate()
    },
    // 生成采购单  跳转
    goToGenerate() {
      this.$router.push({
        path: '/purchaseManage/purchaseOrderDetail',
        query: { source: 'materialRequestDetail' }
      })
    },
    handlRequestForm(row) {
      this.$router.push({
        path: '/materialDispatchManage/materialPickDetail',
        query: { orderNo: row.orderNo || '' }
      })
    },
    pickSuccess() {
      this.getDetail()
      this.getEquipmentReceiveOrderList()
    },
    // 生成领料单
    generatePickOrder() {
      if (this.multipleSelection.length === 0) {
        this.$message.error('请选择要生成领料单的设备')
        return
      }
      if (this.multipleSelection.some((item) => item.stockQuantity <= 0)) {
        this.$message.error('请选择有库存的设备')
        return
      }
      this.isShowMaterialPickConfirmDialog = true
    },
    handleSelectionChange(val) {
      this.multipleSelection = JSON.parse(JSON.stringify(val))
      this.multipleSelection.forEach((item) => {
        item.assignQuantity = item.readyAssignQuantity
      })
    },
    handlePreview(row) {
      this.showImgList = [row.previewUrl]
      this.showViewer = true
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
    // 新增设备
    addEquipmentBack(data) {
      data.forEach((item) => {
        item.equipmentTypeId = item.auxiliaryEquipmentId
      })
      const list = Array.isArray(data) ? data : [data]

      // 用 Map 保存本次新选择的
      const newMap = new Map(list.map((item) => [item.equipmentTypeId, item]))

      // 遍历旧数据，保留用户输入过的数据（如 applyQuantity）
      const merged = []

      this.form.equipmentContents.forEach((oldItem) => {
        if (newMap.has(oldItem.id)) {
          const newItem = newMap.get(oldItem.equipmentTypeId)

          // 把旧的输入字段合并到新的数据上（例如申领数量 applyQuantity）
          merged.push({
            ...newItem,
            applyQuantity: oldItem.applyQuantity || newItem.applyQuantity || ''
          })

          // 用过的移掉，避免重复
          newMap.delete(oldItem.equipmentTypeId)
        }
      })

      // 剩下的就是新增的，直接 push
      newMap.forEach((item) => {
        merged.push({
          ...item,
          applyQuantity: 1 // 新增默认空
        })
      })

      // 最终结果：只保留新选择的 + 用户输入不丢失
      this.form.equipmentContents = merged
    },

    // 改变什么数量 type：绑定的字段
    onChangeNum(row, type) {
      // 判断输入的值是不是有效数字且大于0
      if (!row[type] || isNaN(Number(row[type])) || Number(row[type]) <= 0) {
        this.$set(row, type, 1)
        return
      }
      // 四舍五入并确保为数字类型
      this.$set(row, type, Math.round(Number(row[type])))
    },
    handleExport() {},
    goBack() {
      this.resetForm()
      this.$router.go(-1)
    },

    submitForm(operationType = '') {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          // 这里可以调用接口提交数据
          try {
            this.pageLoading = true
            this.orderNo
              ? await equipmentApplyOrderModify({ ...this.form, operationType: 'REPAIR_APPLY' })
              : await equipmentApplyOrderCreate({ ...this.form, operationType })
            this.$message.success(`${this.orderNo ? '修改' : '新增'}成功！`)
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
      if (!this.orderNo) return
      try {
        this.pageLoading = true
        const data = await equipmentApplyOrderDetail({ orderNo: this.orderNo })
        data.equipmentContents.forEach((item) => {
          item.auxiliaryEquipmentId = item.equipmentTypeId
          item.cooperateDataFlag = false
        })
        data.expectedDate = dayjs(+data.expectedDate).format('YYYY-MM-DD')
        this.form = JSON.parse(JSON.stringify(data))
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },

    async getEquipmentReceiveOrderList() {
      if (!this.orderNo) return
      try {
        this.pageLoading = true
        const { result } = await equipmentReceiveOrderList({ parentOrderNo: this.orderNo })
        this.equipmentReceiveOrderList = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    checkSelectable(row, index) {
      // status != 'IN_APPLY' 时不可选，待分配数量为0时不可选
      return this.status === 'IN_APPLY' && row.readyAssignQuantity > 0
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
