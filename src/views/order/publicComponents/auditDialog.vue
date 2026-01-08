<template>
  <div>
    <el-dialog title="审核工单" :visible.sync="dialogVisible" width="520px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <div class="itemTitle">工作信息</div>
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
      <div class="itemTitle" style="margin-top: 10px">绩效分配</div>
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

      <div class="footer" slot="footer">
        <el-button type="primary" size="small" @click="tapSubmit">通过审核</el-button>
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
    }
  },
  mounted() { },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },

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
    initData(performance, projectName) {
      this.dialogVisible = true
      this.performanceContents = JSON.parse(JSON.stringify(performance.performanceContents))
      this.performanceRecords = JSON.parse(JSON.stringify(performance.performanceRecords))
      this.projectName = projectName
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
      }
      let totalApprove = 0
      for (let i = 0; i < this.performanceRecords.length; i++) {
        totalApprove += this.performanceRecords[i].allocationRatio
      }

      if (this.turnToRightNumber(totalApprove) != 100) {
        this.$message.error('绩效总分应该为100')
        return
      }

      ApiRepair.orderApprove(param)
        .then((response) => {
          this.$emit('success')
          this.dialogVisible = false
        })
        .catch((err) => {
          this.$log.error(err)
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
