<template>
  <div class="head-tool">
    <div class="side-switch" @click="toggleSide" :class="{ 'trans-rotate': !sidebarOpen }">
      <i class="iconfont icon-bars"></i>
    </div>
    <div class="app-name">{{ applicationName }}</div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
export default {
  name: 'NavBar',
  computed: {
    applicationName() {
      return this.$store.getters.moduleName
    },
    ...mapGetters(['avatar', 'username', 'sidebarOpen'])
  },
  methods: {
    toggleSide: function() {
      this.$store.dispatch('toggleSideBar')
    },
    logout() {
      this.$store.dispatch('InvalidToken')
    }
  }
}
</script>

<style scoped lang='scss'>
.head-tool {
  padding: 5px 0;
  height: 100%;
}
.trans-rotate {
  transform: rotate(90deg);
}
.app-name {
  font-size: 16px;
    font-family: PingFangSC-Medium;
  line-height: 40px;
  float: left;
  font-weight: bold;
}
.side-switch {
  float: left;
  padding: 5px 0;
  margin-right: 20px;
}
.side-switch i {
  font-size: 20px;
  line-height: 30px;
  cursor: pointer;
}
.side-switch:hover {
  color: #66b1ff;
}
.right-menu {
  float: right;
  height: 100%;
  line-height: 40px;
}
.right-menu:focus {
  outline: none;
}
.right-menu-item {
  display: inline-block;
  height: 100%;
  font-size: 14px;
  color: #333;
  vertical-align: text-bottom;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: normal;
}
.hover-effect {
  cursor: pointer;
  transition: background 0.3s;
}
.hover-effect:hover {
  background: rgba(0, 0, 0, 0.025);
}
.avatar-wrapper i {
  font-size: 12px;
}
.user-avatar {
  cursor: pointer;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  margin-top: 4px;
  /*overflow: hidden;*/
  /*padding: 5px;*/
}
.menu {
  overflow: initial;
}
</style>
