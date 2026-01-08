<template>
  <el-form-item :required="required" :prop="prop || null" :label="title ? `${title}：` : null">
    <el-input
      :size="size"
      :type="type"
      :rows="rows || 0"
      :disabled="disabled"
      :placeholder="placeholder || `请输入${title}`"
      v-model.trim="curValue"
      :clearable="clearable"
      :maxlength="maxlength"
      show-word-limit
    />
  </el-form-item>
</template>
<script>
export default {
  name: 'formInput',
  props: {
    title: String,
    value: [String, Number],
    placeholder: String,
    width: String,
    clearable: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    required: {
      type: Boolean,
      default: false
    },
    maxlength: [String, Number],
    prop: String,
    type: {
      type: String,
      default: 'text'
    },
    rows: {
      type: Number,
      default: 4
    },
    size: {
      type: String,
      default: 'small'
    }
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

<style lang="scss" scoped>
/deep/ .el-form-item__label {
  font-family: 'PingFangSC-Regular';
  font-weight: 500;
  color: rgba(0, 0, 0, 0.65) !important;
}
</style>
