<template>
  <el-form-item :prop="prop || null" :label="title ? `${title}：` : null" :required="required">
    <el-select
      :disabled="disabled"
      filterable
      v-model="curValue"
      :placeholder="placeholder || `请选择${title}`"
      :clearable="clearable"
      :multiple="multiple"
      :collapse-tags="multiple"
      popper-class="contentSettingPopper"
    >
      <el-option v-for="item in options" :key="item.key" :label="item.label" :value="item.key"></el-option>
    </el-select>
  </el-form-item>
</template>
<script>
export default {
  name: 'normalSelect',
  props: {
    title: String,
    value: [String, Number, Array],
    placeholder: String,
    width: String,
    clearable: {
      type: Boolean,
      default: true
    },
    multiple: {
      //是否多选
      type: Boolean,
      default: false
    },
    collapseTags: {
      //在多选情况下是否隐藏多余tag
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    options: {
      required: true,
      type: Array,
      default: () => []
    },
    required: {
      type: Boolean,
      default: false
    },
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

<style scoped>
.el-select {
  width: 100%;
}
</style>
