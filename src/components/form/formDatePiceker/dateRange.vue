<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2023-11-02 21:56:00
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-25 11:32:35
-->
<template>
  <el-form-item :required="required" :prop="prop || null" :label="title ? `${title}：` : null">
    <el-date-picker :disabled="disabled" v-model="curValue" type="daterange" range-separator="至"
      :start-placeholder="startPlaceholder" :end-placeholder="endPlaceholder" :clearable="clearable"
      :value-format="valueFormat" :picker-options="pickerOptions || null">
    </el-date-picker>
  </el-form-item>
</template>
<script>
import utils from '@/utils'

export default {
  name: 'formInput',
  props: {
    title: String,
    value: Array,
    width: String,
    clearable: {
      type: Boolean,
      default: true,
    },
    startPlaceholder: {
      type: String,
      default: '开始日期',
    },
    endPlaceholder: {
      type: String,
      default: '结束日期',
    },
    prop: String,
    valueFormat: {//日期格式
      type: String,
      default: 'yyyy-MM-dd',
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
        return this.value || []
      },
      set(val) {
        console.log('val', val);
        this.$emit('input', val)
        this.$emit('change', val)
      }
    }
  }
}
</script>

<style scoped></style>
