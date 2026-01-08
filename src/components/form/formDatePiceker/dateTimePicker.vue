<!--
 * @Descripttion: 年月日时分选择器
 * @Author: hehua
 * @Date: 2024-07-05 14:57:45
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-24 16:38:17
-->
<template>
  <el-form-item :required="required" :prop="prop || null" :label="title ? `${title}：` : null">
    <el-date-picker :picker-options="pickerOptions" v-model="curValue" :value-format="valueFormat" :format="valueFormat"
      :clearable="clearable" type="datetime" :placeholder="placeholder || `请选择${title}`">
    </el-date-picker>
  </el-form-item>
</template>
<script>
import utils from '@/utils'

export default {
  name: 'formInput',
  props: {
    title: String,
    value: String,
    width: String,
    placeholder: String,
    clearable: {
      type: Boolean,
      default: true,
    },
    prop: String,
    valueFormat: {//日期格式
      type: String,
      default: 'yyyy-MM-dd HH:mm',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    required: {
      type: Boolean,
      default: false,
    },
    pickerOptions: Object,//一些处理日期样式格式的参数
  },
  computed: {
    curValue: {
      get() {
        return this.value || ''
      },
      set(val) {
        this.$emit('input', val)
        this.$emit('change', val)
      }
    }
  }
}
</script>

<style scoped></style>
