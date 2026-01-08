<template>
  <div class="material-line-component">
    <el-button icon="el-icon-delete" class="delete-line-btn" circle v-if="serial" @click="tapDelete" />
    <div class="flex-item">
      <span>{{ serial + 1 }}</span>
    </div>
    <div class="flex-item flex-double">
      <el-input placeholder="请输入材料名称" v-model="materialName" />
    </div>
    <div class="flex-item flex-double">
      <el-input placeholder="请输入线型型号" v-model="model" />
    </div>
    <div class="flex-item">
      <el-input placeholder="请输入单位" v-model="unit" />
    </div>
    <div class="flex-item flex-double">
      <el-input-number v-model="amount" placeholder="数量" :min="1" step-strictly :step="1"></el-input-number>
    </div>
    <div class="flex-item flex-double">
      <el-input placeholder="请输入备注" v-model="materialSign" />
    </div>
  </div>
</template>

<script>
export default {
  name: 'materialLine',
  data() {
    return {
      materialName: '',
      model: '',
      unit: '米',
      amount: '', //数量
      materialSign: '' //备注
    }
  },
  props: {
    serial: Number
  },
  methods: {
    tapDelete() {
      this.$emit('onDelete', this.serial)
    },
    getValues() {
      //保证 名称 型号 数量都有值  单位 备注不管
      if (this.materialName && this.model && this.amount) {
        return {
          complex: true,
          value: {
            name: this.materialName, //材料名称
            amount: this.amount,
            model: this.model,
            memo: this.materialSign, //备注
            unit: this.unit //单位
          }
        }
      }
      return { complex: false }
    }
  }
}
</script>

<style lang="scss">
.material-line-component {
  position: relative;
  border-bottom: 1px solid #ddd;
  display: flex;
  padding: 10px 30px 10px 0;
  .flex-item > .el-input.el-input--small .el-input__inner {
    border-radius: 0;
    border-width: 0;
  }
  .delete-line-btn {
    position: absolute;
    top: 13px;
    border: none;
    right: -5px;
    color: #f53c3c;
  }
  .flex-item {
    padding: 0 5px;
    flex: 1;
    &.flex-double {
      flex: 2;
    }
  }
}
</style>
