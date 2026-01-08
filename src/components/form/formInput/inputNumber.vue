<template>
  <el-form-item :prop="prop || null" :label="title ? `${title}：` : null">
    <el-input-number :disabled="disabled" :clearable="clearable" v-model.trim="curValue" :min="min" :max="max" :precision="precision"
      :placeholder="placeholder || `请输入${title}`"></el-input-number>
  </el-form-item>
</template>
<script>
export default {
  name: 'formInput',
  props: {
    title: String,
    precision: {
      type: Number,
      default: undefined,
    },
    value: [String, Number],
    placeholder: String,
    width: String,
    clearable: {
      type: Boolean,
      default: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    min: {
      type: Number,
      default: 0,
    },
    max: Number,
    maxlength: [String, Number],
    prop: String
  },
  computed: {
    curValue: {
      get() {
        return this.value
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
