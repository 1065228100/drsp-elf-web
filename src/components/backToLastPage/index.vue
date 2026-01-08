<template>
  <div class="back--container">
    <img class="backImg" :src="require('@/assets/imgs/order/back.png')" @click="backToLastPage()" />
    <div class="middleLine"></div>
    <span class="order--detail">{{ title || '订单详情' }}</span>
  </div>
</template>

<script>
export default {
  name: 'backToLastPage',
  components: {},
  props: ['lastPageUrl', 'title'],
  data() {
    return {}
  },
  computed: {},
  created() {},
  mounted() {},
  methods: {
    backToLastPage() {
      if (this.lastPageUrl) {
        this.$router.replace(this.lastPageUrl)
      } else {
        this.$router.go(-1)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.back--container {
  background: #ffffff;
  box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  height: 56px;

  .backImg {
    width: 17px;
    display: inline-block;
    margin: 20px 0 0 20px;
    cursor: pointer;
  }

  .middleLine {
    width: 1px;
    height: 24px;
    background: #dedede;
    display: inline-block;
    margin: 0 8px;
    position: relative;
    top: 3px;
  }

  .order--detail {
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #222222;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    display: inline-block;
    vertical-align: top;
    margin-top: 17px;
  }
}
</style>
