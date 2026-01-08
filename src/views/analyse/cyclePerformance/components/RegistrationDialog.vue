<!-- 服务站绩效发放登记弹框  -->
<template>
  <el-dialog
    :title="title"
    :visible.sync="isShowDialog"
    @close="onCancel"
    width="650px"
    custom-class="contentSettingDialog"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="100px">
      <el-form-item label="核发周期：" prop="time">
        <el-select
          v-model="form.time"
          style="width: 120px"
          placeholder="请选择"
          filterable
          size="small"
          @change="getDetail(form.time)"
        >
          <el-option v-for="item in timeList" :label="item.label" :value="item.value" :key="item.value" />
        </el-select>
        <el-date-picker
          :class="{ date_picker: true }"
          class="btn"
          disabled
          size="mini"
          type="daterange"
          v-model="planTime"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 270px; height: 30px; min-width: 60px"
          value-format="yyyy-MM-dd"
        />
      </el-form-item>

      <el-form-item label="备注：" prop="desc">
        <el-input type="textarea" v-model="form.desc" placeholder="请输入备注" />
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
      <el-button @click="onCancel" size="small">取 消</el-button>
      <el-button type="primary" @click="onConfirm" size="small" :loading="isLoading">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import dayjs from 'dayjs'
import Api from '@/apis/analyes'
import ApiOrder from '@/apis/order'

export default {
  name: 'RegistrationDialog',
  props: {
    isShow: {
      type: Boolean,
      default: false
    },
    title: {
      type: String
    },
    time: [Number, String],
    // 绩效结算类型 1:服务站 2:工程师
    type: {
      type: [Number, String],
      require: true
    }
  },
  data() {
    return {
      form: {
        time: '',
        desc: ''
      },
      rules: {
        time: [{ required: true, message: '请选择时间', trigger: 'change' }],
        desc: [{ required: true, message: '请填写备注', trigger: 'blur' }]
      },
      timeList: [], // 时间列表
      planTime: [],
      isLoading: false,
      isCalcData: false,
      startDate: '',
      endDate: ''
    }
  },
  computed: {
    isShowDialog: {
      get() {
        return this.isShow
      },
      set(value) {
        this.$emit('update:isShow', value)
      }
    }
  },
  created() {
    this.timeList = this.getLastYearMonths()
  },
  watch: {
    time: {
      handler(value) {
        const str = dayjs(value).format('YYYY-MM')
        this.form.time = dayjs(str).valueOf()
        this.getDetail()
      },
      immediate: true
    }
  },
  methods: {
    handleTime(time) {
      const YearMonth = dayjs(time).format('YYYY-MM')
      let newStartDate
      let endStartDate
      // 如果 false 为上下月
      if (!this.isCalcData) {
        const lastMonth = dayjs(time).subtract(1).format('YYYY-MM')
        const nextMonth = dayjs(time).add(1, 'M').format('YYYY-MM')
        // 开始大于结束 取上月开始和本月结束
        if (this.startDate > this.endDate) {
          newStartDate = `${lastMonth}-${this.startDate}`
          endStartDate = `${YearMonth}-${this.endDate}`
        } else {
          // 结束大于开始 取当月结束和下月开始
          newStartDate = `${YearMonth}-${this.startDate}`
          endStartDate = `${nextMonth}-${this.endDate}`
        }
      } else {
        // 如果 true 计算日期默认选当月
        newStartDate = `${YearMonth}-${this.startDate}`
        endStartDate = `${YearMonth}-${this.endDate}`
      }

      this.planTime = [newStartDate, endStartDate]
      this.$emit('change', this.planTime)
    },
    /**
     * 获取配置信息
     * @param time
     * @returns {Promise<void>}
     */
    async getDetail(time) {
      const { startDate, endDate } = await ApiOrder.performanceCycleInfoAPI()
      let lastDay
      if (time) {
        lastDay = dayjs(time).endOf('month').date()
      } else {
        lastDay = dayjs().endOf('month').date()
      }

      this.isCalcData = !startDate || !endDate
      this.startDate = startDate || 1
      this.endDate = endDate || lastDay
      this.handleTime(this.form.time)
    },
    getLastYearMonths() {
      const months = []
      const currentDate = new Date()
      for (let i = 0; i < 12; i++) {
        // 创建一个新日期，避免修改 currentDate
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
        const year = date.getFullYear()
        const month = date.getMonth() + 1 // getMonth 返回的是 0-11，所以要加 1
        const label = `${year}年${month.toString().padStart(2, '0')}月`
        const value = date.getTime() // 获取时间戳
        months.push({ label, value })
      }

      return months
    },
    /**
     * 点击确定
     */
    onConfirm() {
      this.$refs.form.validate(async (flag) => {
        if (!flag) {
          return
        }
        try {
          this.isLoading = true
          await Api.issuanceRegistration({
            memo: this.form.desc,
            settleCycle: dayjs(this.form.time).format('YYYY-MM'),
            settleType: this.type
          })
          this.$message.success('发放登记成功！')
          this.$emit('confirm')
          this.onCancel()
        } catch (e) {
          this.$message.error(e.errMsg || '发放登记失败！')
        }
        this.isLoading = false
      })
    },
    /**
     * 点击取消
     */
    onCancel() {
      this.isShowDialog = false
      this.isLoading = false
      this.form.desc = '' // 清空
      this.$refs.form.clearValidate(['desc']) // 只清除 "desc" 字段的校验信息
    }
  }
}
</script>

<style scoped lang="scss"></style>
