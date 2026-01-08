<template>
  <div>
    <el-dialog title="审核工单" :visible.sync="dialogVisible" width="520px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <div class="itemTitle">工作信息：</div>
      <div class="baseItem">
        <div v-for="(item, index) in performanceContents" :key="index" class="item">
          <span class="itemTitle">{{ item.typeName }}</span>
          <div class="input">
            <el-input-number :disabled="item.dataType == 1 || isInspect" controls-position="right" size="mini"
              v-model="item.typeCount" placeholder="请输入" :min="0" step-strictly :step="1" style="width: 100px"
              @change="changeScore(item)"></el-input-number>
            <sub>{{ getUnit(item) }}</sub>
          </div>
          <span class="itemInfo">
            <span class="score">{{ item.calcScore }}</span>
            <span class="unit">分</span>
          </span>
        </div>
      </div>
      <div class="itemTitle" style="margin-top: 10px">绩效分配：</div>
      <div class="meritsItem">
        <div v-for="(item, index) in performanceRecords" :key="index" class="item">
          <div class="itemTitle">
            <div style="font-size: 13px;line-height: 24px;height: 20px;">{{ item.userName }}</div>
            <div style="font-size: 12px;line-height: 20px;height: 20px;">{{ item.phone }}</div>
          </div>
          <div class="input">
            <el-input-number v-model="item.allocationRatio" placeholder="请输入" :min="0" step-strictly :step="1"
              size="mini" controls-position="right" style="width: 100px" :precision="0"
              @change="changeSinglePerformanceRecords(item)"></el-input-number>
            <sub>%</sub>
          </div>
          <span class="itemInfo">
            <span class="score">{{ item.allocationScore }}</span>
            <span class="unit">分</span>
          </span>
        </div>
      </div>
      <div v-if="projectMustFlag">
        <div class="itemTitle" style="margin-top: 10px">所属项目：</div>
        <div class="meritsItem">
          <div class="item">
            <div class="itemTitle">{{ projectName }}</div>
          </div>
        </div>
        <div class="itemTitle" style="margin-top: 10px;display: block;">
          所选器材-信息化器材：{{ !equipmentContents.length ? '暂无数据' : '' }}
        </div>
        <div class="meritsItem" v-if="equipmentContents.length">
          <div v-for="(item, index) in equipmentContents" :key="index" class="item"
            :style="{ height: item.serialNumber ? '72px' : '55px' }">
            <div class="itemTitle">
              <p class="font-1">{{ item.equipmentName }}</p>
              <p class="font-2">型号：{{ item.modelNumber }}</p>
              <p class="font-2">品牌：{{ item.brand }}</p>
              <p v-if='item.serialNumber' class="font-2">序列号：{{ item.serialNumber }}</p>
            </div>
            <div class="input" style="width: 115px;" :style="{ marginTop: item.serialNumber ? '17px' : '9px' }">
              <el-input-number v-model="item.installQuantity" placeholder="请输入" :min="1"
                :max="Number(item.storeQuantity || 999)" step-strictly :step="1" size="mini" controls-position="right"
                style="width: 100%" :precision="0"></el-input-number>
            </div>
            <span class="itemInfo" :style="{ marginTop: item.serialNumber ? '17px' : '9px' }">
              <span class="unit">库存</span>
              <span class="score">{{ item.storeQuantity }}</span>
              <span class="unit">台</span>
            </span>
          </div>
        </div>
        <div class="itemTitle" style="margin-top: 10px;display: block;">
          所选器材-库存器材：{{ !auxiliaryEquipments.length ? '暂无数据' : '' }}
        </div>
        <div class="meritsItem" v-if="auxiliaryEquipments.length">
          <div v-for="(item, index) in auxiliaryEquipments" :key="index" class="item"
            :style="{ height: item.serialNumber ? '72px' : '55px' }">
            <div class="itemTitle">
              <p class="font-1" style="line-height: 60px;">{{ item.equipmentName }}</p>
            </div>
            <div class="input" style="width: 115px;" :style="{ marginTop: item.serialNumber ? '17px' : '9px' }">
              <el-input-number v-model="item.installQuantity" placeholder="请输入" :min="1"
                :max="Number(item.storeQuantity || 999)" step-strictly :step="1" size="mini" controls-position="right"
                style="width: 100%" :precision="0"></el-input-number>
            </div>
            <span class="itemInfo" style="text-align: center;line-height: 50px;">--</span>
          </div>
        </div>
        <div class="itemTitle" style="margin-top: 10px">是否需要结算：</div>
        <div class="meritsItem" style="padding-top: 5px;">
          <el-radio v-model="settledNeed" label="需要结算">需要结算</el-radio>
          <el-radio :disabled="notSettledNeed" v-model="settledNeed" label="不需要结算">不需要结算</el-radio>
        </div>
      </div>

      <div class="footer" slot="footer">
        <el-button :loading="btnLoading" type="primary" size="small" @click="tapSubmit">通过审核</el-button>
        <el-button type="default" size="small" @click="reject">退回</el-button>
        <el-button type="default" @click="cancle" size="small">取消</el-button>
      </div>
    </el-dialog>
    <el-dialog title="退回原因" :visible.sync="backDialogVisible" custom-class="contentSettingDialog"
      :close-on-click-modal="false" :lock-scroll="true" width="450px">
      <div>
        <el-form ref="form" :model="form" size="small" :rules="rules" label-width="90px">
          <el-form-item label="退回原因：" prop="reason" style="margin-bottom: 0">
            <el-input show-word-limit v-model="form.reason" placeholder="请输入退回原因" :maxlength="100"></el-input>
          </el-form-item>
        </el-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" type="primary" @click="confirm">确定</el-button>
        <el-button size="small" @click="cancel">取消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import ApiRepair from '@/apis/repair'
import ApiOrder from '@/apis/order'
export default {
  name: 'handleWarningDialog',
  props: ['isInspect'],
  data() {
    return {
      dialogVisible: false,
      performanceRecords: [],
      performanceContents: [],
      backDialogVisible: false,
      form: {
        reason: ''
      },
      rules: {
        reason: [
          { required: true, message: '输入内容不能为空', trigger: 'change', whitespace: true },
          { max: 100, message: '长度不能超过100', trigger: 'change' }
        ]
      },
      belongItem: null,
      belongItemlist: [],
      projectName: '',
      projectMustFlag: false,
      equipmentContents: [],//辅助器材
      auxiliaryEquipments: [],//库存器材
      settledNeed: '需要结算',
      btnLoading: false,
    }
  },
  mounted() { },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    //是否禁用不需要结算按钮
    notSettledNeed() {
      let disable = false
      if (this.equipmentContents && this.equipmentContents.length) {
        this.equipmentContents.forEach(item => {
          if (!item.auxiliaryEquipmentId && item.installQuantity > 0) {
            disable = true
            this.settledNeed = '需要结算'
          }
        })
      }
      return disable
    }
  },
  methods: {
    cancel() {
      this.backDialogVisible = false
      this.$refs.form.resetFields()
    },
    confirm() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          // 确定按钮点击事件
          if (!this.form.reason) {
            this.$message.error('退回原因不能为空')
            return
          } else if (this.form.length > 100) {
            this.$message.error('退回原因长度不能超过100')
            return
          }
          let param = {
            orderNo: this.orderNo,
            memo: this.form.reason
          }
          ApiOrder.orderReject(param)
            .then((response) => {
              this.$emit('success')
              this.backDialogVisible = false
              this.dialogVisible = false
            })
            .catch((err) => {
              this.$log.error(err)
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        } else {
          return false
        }
      })
    },
    getUnit(val) {
      return val.calcType == 1 ? '个' : '元'
    },
    turnToRightNumber(x) {
      if (isNaN(x)) return x
      return Math.round(+x * 100) / 100
    },
    changeScore(item) {
      item.calcScore = this.turnToRightNumber((item.typeCount * item.score) / (item.scale || 1))
      this.changePerformanceRecords(item)
    },
    changeSinglePerformanceRecords(item) {
      let totalCount = 0
      for (let i = 0; i < this.performanceContents.length; i++) {
        totalCount += this.performanceContents[i].calcScore
      }
      item.allocationScore = this.turnToRightNumber((totalCount * item.allocationRatio) / 100)
    },
    changePerformanceRecords() {
      let totalCount = 0
      for (let i = 0; i < this.performanceContents.length; i++) {
        totalCount += this.performanceContents[i].calcScore
      }
      this.performanceRecords.forEach((x) => {
        x.allocationScore = this.turnToRightNumber((totalCount * x.allocationRatio) / 100)
      })
      this.performanceRecords = JSON.parse(JSON.stringify(this.performanceRecords))
    },
    initData(performance, detail,) {
      this.dialogVisible = true
      const { projectMustFlag, projectName, auxiliaryEquipments, equipmentContents } = detail
      this.performanceContents = JSON.parse(JSON.stringify(performance.performanceContents))
      this.performanceRecords = JSON.parse(JSON.stringify(performance.performanceRecords))
      this.projectName = projectName
      this.projectMustFlag = projectMustFlag
      if (!projectMustFlag) { this.settledNeed = '' }
      this.equipmentContents = JSON.parse(JSON.stringify(equipmentContents))
      this.auxiliaryEquipments = JSON.parse(JSON.stringify(auxiliaryEquipments))
    },
    reject() {
      this.backDialogVisible = true
      this.form.reason = ''
    },
    tapSubmit() {
      let param = {
        orderNo: this.orderNo,
        performanceRecords: this.performanceRecords,
        performanceContents: this.performanceContents,
        equipmentContents: this.equipmentContents,
        auxiliaryEquipments: this.auxiliaryEquipments,
        settledNeed: this.settledNeed
      }
      let totalApprove = 0
      for (let i = 0; i < this.performanceRecords.length; i++) {
        totalApprove += this.performanceRecords[i].allocationRatio
      }
      for (let i = 0; i < this.equipmentContents.length; i++) {
        if (!this.equipmentContents[i].installQuantity) {
          return this.$message.error('请选择器材数量')
        }
      }
      for (let i = 0; i < this.auxiliaryEquipments.length; i++) {
        if (!this.auxiliaryEquipments[i].installQuantity) {
          return this.$message.error('请选择器材数量')
        }
      }
      if (this.turnToRightNumber(totalApprove) != 100) {
        return this.$message.error('绩效总分应该为100')
      }
      this.btnLoading = true
      ApiRepair.orderApprove(param)
        .then((response) => {
          this.$emit('success')
          this.btnLoading = false
          this.dialogVisible = false
        })
        .catch((err) => {
          this.$log.error(err)
          this.btnLoading = false
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    cancle() {
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped lang='scss'>
.itemTitle {
  display: inline-block;
  width: 200px !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.baseItem,
.meritsItem {
  .item {
    background: #f4f7fd;
    border-radius: 5px;
    height: 40px;
    line-height: 40px;
    margin-top: 10px;
    font-size: 14px;
    white-space: nowrap;

    .itemTitle {
      width: 80px;
      display: inline-block;
      margin-left: 20px;
    }

    .input {
      display: inline-block;
      vertical-align: top;
    }

    .itemInfo {
      display: inline-block;
      margin-left: 20px;
      vertical-align: top;
      width: 95px;
      text-align: right;
    }

    .score {
      font-weight: bold;
      font-size: 16px;
    }

    .unit {
      font-size: 13px;
    }
  }
}

.font-1 {
  font-size: 13px;
  line-height: 24px;
}

.font-2 {
  font-size: 11px;
  line-height: 16px;
  height: 16px;
}
</style>
