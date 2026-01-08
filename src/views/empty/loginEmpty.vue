<template>
  <div class="el-container empty-page-root" :style="{backgroundImage: `url(${require('./back.png')})`,backgroundSize: '100% 100%'}">
    <keep-alive>
      <router-view class="empty-route-view"/>
    </keep-alive>
  </div>
</template>

<script>
export default {
  name: 'loginEmpty'
}
</script>

<style scoped lang="scss">
.empty-page-root {
  height: 100%;
  background-color: #f6f7f8;
  .empty-route-view {
    background-color: #fff;
    border-radius: 10px;
    margin: 0 auto;
    /*margin-top: 100px;*/
  }
}
</style>
