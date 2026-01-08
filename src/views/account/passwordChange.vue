<template>
  <div class="flex-container change-password-page">
    <process-bar :state="state" />
    <div class="edit-form-box">
      <change-step1 :loading.sync="loading" v-if="state === 0" @passSkip="passSkip" @cancelProcess="cancelProcess" />
      <change-step2
        :loading.sync="loading"
        v-else-if="state === 1"
        :verify-key="verifyKey"
        @passSkip="passSkip"
        @cancelProcess="cancelProcess"
      />
      <change-step3 v-else-if="state === 2" />
    </div>
  </div>
</template>

<script>
import ProcessBar from './components/processBar'
import ChangeStep1 from './components/changeStep1'
import ChangeStep2 from './components/changeStep2'
import ChangeStep3 from './components/changeStep3'

export default {
  name: 'passwordChange',
  components: { ChangeStep3, ChangeStep2, ChangeStep1, ProcessBar },
  data() {
    return {
      loading: false,
      state: 0,
      verifyKey: '' //验证完成手机后 得到一个通行证
    }
  },
  methods: {
    //点击取消  中断修改密码
    cancelProcess() {
      this.$router.back()
    },
    passSkip(verifyKey) {
      if (verifyKey) {
        this.verifyKey = verifyKey
      }
      this.state++
    }
  }
}
</script>

<style scoped lang="scss">
.change-password-page {
  flex-direction: column;
  width: 1000px;
  height: 500px;
  padding: 60px 140px;
  .edit-form-box {
    padding: 60px 120px 20px;
  }
}
</style>
