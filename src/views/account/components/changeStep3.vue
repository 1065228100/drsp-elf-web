<template>
  <div class="change-step3-component">
    <div class="success-box">
      <div class="success-icon-box">
        <img class="full-image" v-asset="'successIcon'" />
      </div>
      <div class="change-success-text">修改成功</div>
      <div class="skip-box">
        {{ second }}s后，自动<span @click="skip">跳转</span>录页
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'changeStep3',
  data() {
    return {
      second: 3,
      inter: ''
    }
  },
  mounted() {
    this.inter = setInterval(() => {
      this.second--
      if (this.second < 1) {
        this.skip()
        clearInterval(this.inter)
      }
    }, 1000)
  },
  destroyed() {
    clearInterval(this.inter)
  },
  methods: {
    skip() {
      //清空 刷新 返回登录页面
      this.$store.dispatch('InvalidToken')
    }
  }
}
</script>

<style scoped lang="scss">
.success-box {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  .success-icon-box {
    width: 64px;
    height: 64px;
  }
  .change-success-text {
    font-family: PingFangSC-Medium;
    font-size: 22px;
    margin-top: 30px;
  }
  .skip-box {
    font-size: 14px;
    margin-top: 20px;
    color: #666;
    span {
      color: #409eff;
      cursor: pointer;
    }
  }
}
</style>
