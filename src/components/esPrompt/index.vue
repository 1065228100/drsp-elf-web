<template>
  <!-- 二次确认弹窗 -->
  <el-dialog width="440px" :class="isShowCustomizeTitle ? 'delete-confirm' : ''" :visible.sync="confirmDialigShow"
    :show-close="false" :title="title" custom-class="contentSettingDialog" :close-on-click-modal="false" append-to-body>
    <template v-if="isShowCustomizeTitle">
      <div class="top">
        <img class="danger" :src="require('./danger.png')">
        <div class="title">{{ title }}</div>
      </div>
      <div class="bottom">{{ content }}</div>
    </template>
    <div>
      <el-form :model="formInfo" :rules="rules" :label-width="labelWidth" ref="ruleForm">
        <el-form-item prop="value" :label="inputName ? `${inputName}：` : null">
          <el-input :type='inputType' :placeholder="placeholder || `请输入${inputName}`" v-model.trim="formInfo.value"
            :clearable="clearable" :maxlength="maxlength" show-word-limit size="small" :rows="6" />
        </el-form-item>
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button v-if="showCancelButton" size="small" @click="cancel">{{ cancelButtonText || '取消' }}</el-button>
      <el-button size="small" type="primary" @click="confirm">{{ confirmButtonText || '确定' }}</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  data() {
    return {
      title: '',
      inputName: '',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      showCancelButton: true,
      confirmDialigShow: true,
      formInfo: {
        value: ''
      },
      rules: {},
      maxlength: 120,
      clearable: true,
      placeholder: null,
      labelWidth: '100px',
      inputType: '',
      content: '',
      isShowCustomizeTitle: false // 是否自定义title
    }
  },
  methods: {
    show(cb) {
      this.showFlag = true
      typeof cb === 'function' && cb.call(this, this)
      return new Promise((resolve, reject) => {
        this.reject = reject
        this.resolve = resolve
      })
    },
    cancel() {
      this.reject('cancel')
      this.hide()
    },
    confirm() {
      this.$refs.ruleForm.validate().then((valid) => {
        if (!valid) return false
        this.resolve(this.formInfo.value)
        this.hide()
      })
    },
    hide() {
      this.showFlag = false
      document.body.removeChild(this.$el)
      this.$destroy()
    }
  }
}
</script>
<style lang='scss' scoped>
.delete-confirm {
  box-shadow: 0px 4px 12px 0px rgba(0, 0, 0, 0.1);
  border-radius: 4px;

  .top {
    display: flex;
    align-items: center;
    margin-bottom: 12px;

    .danger {
      width: 30px;
      height: 24px;
      margin-right: 12px;
    }

    .title {
      font-family: PingFangSC-Medium;
      font-size: 16px;
      color: rgba(0, 0, 0, 0.85);
      line-height: 24px;
    }
  }

  .bottom {
    font-size: 14px;
    font-weight: 400;
    color: #324457;
    line-height: 22px;
    margin-top: 20px;
    margin-bottom: 12px;
  }

  /deep/ .el-dialog__header {
    display: none;
  }

  /deep/ {
    .el-dialog__body {
      padding: 24px;
    }

    .el-dialog__footer {
      border: none;
      line-height: 0;
      padding: 8px 24px 24px 0 !important;
    }
  }
}

.el-form-item {
  margin-bottom: 0;
}
</style>
