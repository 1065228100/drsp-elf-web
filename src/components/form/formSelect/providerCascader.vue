<template>
  <el-form-item :prop="prop || null" :label="title ? `${title}：` : null">
    <provider-select ref="cascader" v-model="curValue" :placeholder="placeholder || `请选择${title}`"
      :clearable="clearable" />
  </el-form-item>
</template>
<script>
import ProviderSelect from '@/components/providerSelect/index'
export default {
  name: 'normalSelect',
  components: { ProviderSelect },
  props: {
    title: String,
    value: [Array, String],
    placeholder: String,
    width: String,
    clearable: {
      type: Boolean,
      default: true,
    },
    prop: String,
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
  },
  methods: {
    closeDropDownVisible() {
      this.$refs.cascader.closeDropDownVisible()
    }
  },
}
</script>

<style scoped></style>
