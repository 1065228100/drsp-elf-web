<!-- 领料单详情 -->
<template>
  <div>
    <div class="app-container" v-loading="pageLoading">
      <!-- 抬头标题 -->
      <el-page-header title="" content="货品领料单详情" @back="goBack" />

      <el-divider></el-divider>
      <OrderHeader title="货品领料单" v-if="orderNo" :orderNo="orderNo" :status="status" :statusMap="flowStatusMap">
        <template #actions>
          <!-- <el-button size="small" type="primary" @click="handleExport">导出</el-button> -->
        </template>
      </OrderHeader>
      <el-form ref="form" :disabled="true" label-width="140px" class="project-form">
        <!-- 领料单号 & 领料方式 & 分配日期-->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="领料单号" prop="orderNo">
              <el-input clearable v-model="form.orderNo" placeholder="请输入领料单号"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="领料方式" prop="flowTypeDesc">
              <el-input clearable v-model="form.flowTypeDesc" placeholder="请输入领料方式"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="分配日期" prop="assignTimeDesc">
              <el-input clearable v-model="form.assignTimeDesc" placeholder="请输入分配日期"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 申领单号 & 申领人 & 申领对象-->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="申领单号" prop="parentOrderNo">
              <el-input clearable v-model="form.parentOrderNo" placeholder="请输入申领单号"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="申领人" prop="applyUserName">
              <el-input clearable v-model="form.applyUserName" placeholder="请输入申领人"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="申领对象" prop="warehouseName">
              <el-input clearable v-model="form.warehouseName" placeholder="请输入申领对象"></el-input>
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
        <el-form-item label="领用备注">
          <el-input
            disabled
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
          <h3 style="mr20">领料清单列表：</h3>
          <!-- <el-button size="small"> <i class="el-icon-plus"></i>选择货品</el-button> -->
        </div>
        <div>货品总数：{{ form.assignTotalQuantity }}</div>
      </div>

      <el-table :data="form.equipmentContents" style="width: 100%" border>
        <!-- <el-table-column type="selection" width="55" :selectable="() => false" /> -->
        <el-table-column prop="groupName" label="货品类型" min-width="120" />
        <el-table-column prop="equipmentName" label="货品名称" min-width="120" />
        <el-table-column prop="modelNumber" label="货品型号" min-width="120" />
        <el-table-column prop="brand" label="货品品牌" min-width="120" />
        <el-table-column prop="unit" label="单位" min-width="120" />
        <el-table-column prop="assignQuantity" label="分配数量" min-width="120" />
        <el-table-column prop="name" label="出库数量" min-width="160">
          <template slot-scope="{ row }">
            {{
              (row.equipmentInfos &&
                row.equipmentInfos.reduce((total, item) => {
                  return total + Number(item.quantity)
                }, 0)) ||
              0
            }}
          </template>
        </el-table-column>
        <el-table-column prop="name" label="序列号" min-width="120">
          <template slot-scope="{ row }">{{ row.serialFlag ? '是' : '否' }}</template>
        </el-table-column>
        <el-table-column prop="unit" label="库存数量" min-width="120" />
        <el-table-column prop="canUsedQuantity" label="操作" width="150" fixed="right">
          <template slot-scope="{ row, $index }">
            <el-button v-if="status != 'READY_STOCK_OUT'" size="small" type="text" @click="handleDetail(row)"
              >查看详情</el-button
            >
            <el-button
              v-else
              size="small"
              type="text"
              :disabled="!['READY_STOCK_OUT'].includes(status)"
              @click="handleTaskSettings(row, $index)"
              >出库选择</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <!-- 发货备注 -->
      <el-form ref="remarkForm" :model="form" :rules="rules" label-width="140px" class="project-form">
        <!-- 发货备注 -->
        <!-- <el-form-item label="发货备注">
          <el-input
            disabled
            type="textarea"
            :rows="3"
            v-model="form.memo"
            placeholder="请输入发货备注"
            class="full-width"
          ></el-input>
        </el-form-item> -->
      </el-form>
      <!-- 按钮 -->
      <div class="form-buttons">
        <el-button @click="goBack" class="confirm-btn">返回</el-button>
        <template>
          <!-- <el-button type="primary" @click="submitSaveForm" class="confirm-btn">保存</el-button> -->
          <el-button
            type="primary"
            @click="submitShipment"
            class="confirm-btn"
            v-if="['READY_STOCK_OUT'].includes(status)"
            >出库</el-button
          >
        </template>
      </div>
    </div>

    <!-- 选择货品弹窗 -->
    <select-material-dialog
      :selectEquipmentId="selectEquipmentId"
      :selectEquipmentInfos="selectEquipmentInfos"
      :warehouseId="form.warehouseId"
      :visible.sync="selectMaterialVisible"
      @confirm="addEquipmentBack"
      :assignQuantity="assignQuantity"
    />

    <!-- 货品详情弹窗 -->
    <goods-dialog
      :tableData="equipmentInfos"
      :orderNo="orderNo"
      :warehouseId="form.warehouseId"
      :equipmentTypeId="equipmentTypeId"
      :dialogVisible.sync="dialogVisible"
    />
  </div>
</template>

<script>
import GoodsDialog from '@/views/materialRequestManage/handoverRecordDetail/components/GoodsDialog.vue'

import {
  equipmentReceiveOrderShipment,
  equipmentReceiveOrderDetail,
  equipmentReceiveOrderModify
} from '@/apis/settlementCenter'
import OrderHeader from '@/views/materialRequestManage/materialRequestForm/components/OrderHeader.vue'
import { flowStatusMap } from '@/utils/enum'
import SelectMaterialDialog from './components/SelectMaterialDialog.vue'
import { formatter } from '@/utils/util'

export default {
  name: 'materialPickDetail',
  components: {
    GoodsDialog,
    OrderHeader,
    SelectMaterialDialog
  },
  data() {
    return {
      formatter,
      dialogVisible: false,
      flowStatusMap,
      form: {},
      rules: {},

      pageLoading: false,
      disabled: false,
      selectMaterialVisible: false,
      selectIndex: '',
      selectEquipmentId: '',
      equipmentTypeId: '',
      selectEquipmentInfos: [],
      assignQuantity: 0,
      equipmentInfos: []
    }
  },
  created() {},
  mounted() {
    this.orderNo ? (this.disabled = true) : (this.disabled = false)
    this.getDetail()
  },
  computed: {
    status() {
      return this.form.flowStatus || ''
    },
    orderNo() {
      return this.$route.query.orderNo || ''
    }
  },

  methods: {
    handleDetail(row) {
      this.dialogVisible = true
      this.equipmentInfos = row.equipmentInfos.map((item) => ({
        ...item,
        equipmentName: row.equipmentName,
        equipmentTypeId: row.equipmentTypeId,
        groupId: row.groupId,
        groupName: row.groupName,
        modelNumber: row.modelNumber,
        brand: row.brand,
        unit: row.unit
      }))
      this.equipmentTypeId = row.equipmentTypeId
    },
    async addEquipmentBack(equipmentInfos) {
      const equipmentInfosTotal = equipmentInfos.reduce((total, item) => {
        return total + Number(item.quantity)
      }, 0)
      if (+equipmentInfosTotal > +this.form.equipmentContents[this.selectIndex].assignQuantity)
        return this.$message.error('出库的数量不能大于分配数量')
      this.$set(this.form.equipmentContents[this.selectIndex], 'equipmentInfos', equipmentInfos)
    },
    // 出库
    async submitShipment() {
      try {
        const { equipmentContents = [] } = this.form
        if (equipmentContents.length === 0) {
          this.$message.error('请选择出库的货品')
          return
        }
        const validationError = equipmentContents.some((item) => {
          if (!item.equipmentInfos || item.equipmentInfos.length === 0) {
            this.$message.error(`请选择${item.equipmentName}需要出库的货品`)
            return true
          }
          return false
        })

        if (validationError) {
          return
        }

        const memo = await this.$esPrompt({
          content: `确定出库？`,
          title: '提示',
          inputName: '',
          rules: { value: [{ required: false, message: '出库原因不能为空', trigger: 'blur' }] },
          maxlength: 120,
          labelWidth: '0px',
          inputType: 'textarea',
          placeholder: '请输入出库备注',
          isShowCustomizeTitle: true
        })
        this.pageLoading = true
        await equipmentReceiveOrderShipment({
          ...this.form,
          memo
        })
        this.$message.success('出库成功！')
        this.goBack()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    //
    async handleTaskSettings(row, index) {
      this.selectEquipmentId = row.equipmentTypeId
      this.selectEquipmentInfos = row.equipmentInfos || []
      this.selectIndex = index
      this.selectMaterialVisible = true
      this.assignQuantity = row.assignQuantity
    },
    // 生成采购单 领料单
    handleGeneratePurchase() {},
    // 退回
    handleBack() {},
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
    // 保存
    async submitSaveForm() {
      // 这里可以调用接口提交数据
      try {
        this.pageLoading = true
        await equipmentReceiveOrderModify({ ...this.form })
        this.$message.success(`保存成功！`)
        this.goBack()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    resetForm() {
      this.$refs.form.resetFields()
    },

    async getDetail() {
      if (!this.orderNo) return
      try {
        this.pageLoading = true
        const data = await equipmentReceiveOrderDetail({ orderNo: this.orderNo })
        data.equipmentContents.forEach((item) => {
          item.shipmentQuantity = item.assignQuantity
          // item.equipmentInfos = []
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
