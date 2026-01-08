<template>
  <div class="app-container main-page monitor-process-page contentSetting statisticalSettings">
    <h1 class="title">绩效统计月周期设定</h1>
    <el-divider></el-divider>
    <el-form size="small" :inline="true" :model="formInline" class="demo-form-inline" :rules="rules">
      <el-form-item label="周期开始时间：" prop="startDate">
        <el-select :disabled="!edit" v-model="formInline.startDate" placeholder="周期开始时间" @change="getEndTime">
          <el-option v-for="option in optionList" :key="option.value" :label="option.name" :value="option.value">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="周期结束时间：" prop="endDate">
        <el-input disabled v-model="formInline.endDate" placeholder="周期结束时间">
          <template slot="append">日</template></el-input
        >
      </el-form-item>
      <el-form-item>
        <template v-if="edit">
          <el-button type="primary" @click="confirm">确定</el-button>
          <el-button @click="edit = false">取消</el-button>
        </template>
        <el-button v-else type="primary" @click="edit = true">编辑</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import ApiOrder from '@/apis/order'
export default {
  name: 'statisticalSettings',
  components: {},
  props: {},
  data() {
    return {
      formInline: {},
      edit: false,
      rules: {
        startDate: [{ required: true, message: '周期开始时间不能为空', trigger: 'change' }]
      },
      optionList: []
    }
  },
  computed: {},
  watch: {},
  created() {
    this.optionList = this.generateDayOptions()
    this.performanceCycleInfoAPI()
  },
  methods: {
    async confirm() {
      try {
        await ApiOrder.performanceCycleModifyAPI(this.formInline)
        this.edit = false
        this.$message.success('编辑成功')
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    async performanceCycleInfoAPI() {
      try {
        const { startDate, endDate } = await ApiOrder.performanceCycleInfoAPI()
        console.log(startDate, endDate)
        this.formInline = { startDate, endDate }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    generateDayOptions() {
      const currentDate = new Date()
      const currentMonth = currentDate.getMonth() // 当前月份（0-11）
      const daysInMonth = new Date(currentDate.getFullYear(), currentMonth + 1, 0).getDate() // 当月天数

      const options = []
      for (let i = 1; i <= daysInMonth; i++) {
        options.push({
          name: `${i}日`,
          value: i
        })
      }

      return options
    },
    getEndTime() {
      const { startDate } = this.formInline
      this.formInline = { ...this.formInline, endDate: this.calculateEndDate(startDate) }
    },
    calculateEndDate(day) {
      const currentDate = new Date()

      if (day === 1) {
        // 当前日期到本月末
        const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
        return endOfMonth.getDate() // 返回日期数字
      } else if (day === 2) {
        // 当前日期到次月 1 日
        const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
        return nextMonth.getDate() // 返回日期数字
      } else {
        // 当前日期到次月 N-1 日
        const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, day - 1)
        return nextMonth.getDate() // 返回日期数字
      }
    }
  }
}
</script>

<style scoped lang="scss">
.statisticalSettings {
  .title {
    position: relative;
    &::after {
      position: absolute;
      top: 5px;
      left: -10px;
      content: '';
      width: 4px;
      height: 20px;
      background-color: #317dff;
    }
  }
}
</style>
