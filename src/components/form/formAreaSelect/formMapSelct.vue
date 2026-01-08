<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-07-05 15:45:15
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-05 15:47:33
-->
<template>
  <el-form-item :required="required" :prop="prop || null" :label="title ? `${title}：` : null">
    <AreaSelection class="area-selection" v-model="addressValue" :province-id.sync="dialogList.province"
      :city-id.sync="dialogList.city" :area-id.sync="dialogList.area" />
    <el-input type="textarea" disabled placeholder="请选择联系地址" v-model="dialogList.detailAddress"
      style="width:500px;max-width:500px!important;" />
    <el-button icon="el-icon-plus" style="margin-top: 7px;margin-left: 5px;" type="text" :disabled="!dialogList.area"
      @click="selectPosition">
      选择位置
    </el-button>
    <el-dialog custom-class="contentSettingDialog" title="位置信息" :visible.sync="showBindAddress" width="1000px"
      append-to-body>
      <bind-map-address ref="bindMapAddressRef" v-if="showBindAddress" :area-code="areaInfo && areaInfo.areaCode"
        :area-list="addressValue" />
      <span slot="footer">
        <el-button @click="showBindAddress = false" size="small">取消</el-button>
        <el-button type="primary" @click="confirmMapAddress" size="small">确定</el-button>
      </span>
    </el-dialog>
  </el-form-item>

</template>
<script>
import AreaSelection from '@/components/areaSelection/index'

export default {
  name: 'formInput',
  components: { AreaSelection },
  props: {
    title: String,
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
    required: {
      type: Boolean,
      default: false,
    },
    maxlength: [String, Number],
    prop: String,
    type: {
      type: String,
      default: 'text',
    },
    rows: {
      type: Number,
      default: 4,
    },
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
