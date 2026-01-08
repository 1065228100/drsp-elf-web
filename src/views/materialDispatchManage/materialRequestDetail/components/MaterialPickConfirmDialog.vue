<!-- 领料单确认 -->
<template>
  <el-dialog
    :title="`货品领料单`"
    :visible.sync="visible"
    width="1200px"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form ref="form" :model="form" label-width="140px" class="project-form">
      <!-- 申领单号 & 申领人 & 申领时间-->
      <!-- <el-row :gutter="24">
        <el-col :span="8">
          <el-form-item label="申领单号：" prop="materialRequestNo" v-if="false">
            <el-input clearable v-model="form.materialRequestNo" disabled placeholder="请输入申领单号"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="申领人：" prop="creatorName">
            <el-input clearable v-model="form.creatorName" disabled placeholder="请输入申领人"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="申领时间：" prop="createTimeDesc">
            <el-input clearable v-model="form.createTimeDesc" disabled placeholder="请输入申领时间"></el-input>
          </el-form-item>
        </el-col>
      </el-row> -->
      <!-- 申领仓库 & 申领类型 & 期望到货日期-->
      <el-row :gutter="24">
        <el-col :span="8">
          <el-form-item label="申领仓库：" prop="warehouseName">
            <el-input clearable v-model="form.warehouseName" disabled placeholder="请输入申领仓库"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="申领类型：" prop="flowTypeDesc">
            <el-input clearable v-model="form.flowTypeDesc" disabled placeholder="请输入申领类型"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="期望到货日期：" prop="expectedDateDesc">
            <el-input clearable v-model="form.expectedDateDesc" disabled placeholder="请输入期望到货日期"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 收货人 & 收货人电话 & 收货地址-->
      <el-row :gutter="24">
        <el-col :span="8">
          <el-form-item label="收货人：" prop="receiver">
            <el-input clearable v-model="form.receiver" disabled placeholder="请输入收货人"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="收货人电话：" prop="receiverPhone">
            <el-input clearable v-model="form.receiverPhone" disabled placeholder="请输入收货人电话"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="领料方式：" prop="flowType">
            <el-input clearable v-model="flowType" disabled placeholder="仓库领料"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="收货地址：" prop="address">
            <el-input clearable v-model="form.address" disabled placeholder="请输入收货地址"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 分配备注 -->
      <el-form-item label="分配备注：">
        <el-input type="textarea" :rows="3" v-model="memo" placeholder="请输入分配备注" class="full-width"></el-input>
      </el-form-item>
    </el-form>
    <el-table :data="tableData" style="width: 100%" border>
      <el-table-column prop="groupName" label="货品类型" min-width="120" />
      <el-table-column prop="equipmentName" label="货品名称" min-width="120" />
      <el-table-column prop="modelNumber" label="货品型号" min-width="120" />
      <el-table-column prop="brand" label="货品品牌" min-width="120" />
      <el-table-column prop="unit" label="单位" min-width="120" />
      <el-table-column prop="readyAssignQuantity" label="待分配数量" min-width="120" />
      <el-table-column prop="canUsedQuantity" label="可分配数量" min-width="120" />
      <el-table-column prop="stockQuantity" label="库存数量" show-overflow-tooltip min-width="150" />
      <el-table-column prop="assignQuantity" label="分配数量" min-width="160">
        <template slot-scope="{ row }">
          <el-input
            size="small"
            @blur="onChangeNum(row, 'assignQuantity')"
            type="number"
            v-model.trim.number="row.assignQuantity"
          />
        </template>
      </el-table-column>

      <el-table-column prop="name" label="序列号" min-width="120">
        <template slot-scope="{ row }">{{ row.serialFlag ? '是' : '否' }}</template>
      </el-table-column>
    </el-table>

    <div slot="footer" class="dialog-footer">
      <!-- 取消 -->
      <el-button @click="handleClose">取消</el-button>
      <!-- 确认生成 -->
      <el-button type="primary" @click="handleConfirm">确认生成</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { equipmentReceiveOrderCreate } from '@/apis/settlementCenter'
export default {
  name: 'MaterialPickConfirmDialog',
  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    form: {
      type: Object,
      default: () => {
        return {}
      }
    },
    tableData: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      memo: '',
      flowType: '仓库领料'
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo || ''
    }
  },
  watch: {},
  created() {},
  methods: {
    // 改变什么数量 type：绑定的字段
    onChangeNum(row, type) {
      // 如果输入的值大于分配数量
      if (row.readyAssignQuantity < row.assignQuantity) {
        this.$message.error('分配数量不能大于待分配数量')
        //   设置 数量 = 待分配数量和库存数量取最小值
        this.$set(row, type, row.readyAssignQuantity > row.stockQuantity ? row.stockQuantity : row.readyAssignQuantity)
        return
      }
      // 判断输入的值是不是有效数字且大于0
      if (!row[type] || isNaN(Number(row[type])) || Number(row[type]) <= 0) {
        this.$set(row, type, 1)
        return
      }
      // 四舍五入并确保为数字类型
      this.$set(row, type, Math.round(Number(row[type])))
    },
    // 确认
    async handleConfirm() {
      if (this.tableData.some((item) => item.assignQuantity > item.readyAssignQuantity)) {
        this.$message.error('分配数量不能大于待分配数量')
        return
      }
      if (this.tableData.some((item) => item.assignQuantity > item.stockQuantity)) {
        this.$message.error('分配数量不能大于库存数量')
        return
      }
      if (this.tableData.some((item) => item.assignQuantity > item.canUsedQuantity)) {
        this.$message.error('分配数量不能大于可分配数量')
        return
      }
      await this.$esConfirm({ content: `确定生成领料单？` })
      const query = {
        parentOrderNo: this.orderNo,
        flowType: 'WAREHOUSE_RECEIVE',
        memo: this.memo,
        equipmentContents: this.tableData
      }
      await equipmentReceiveOrderCreate(query)
      this.$message.success('生成成功')
      this.handleClose()
      this.$emit('success')
    },
    // 关闭
    handleClose() {
      this.$emit('update:visible', false)
    }
  }
}
</script>

<style scoped></style>
