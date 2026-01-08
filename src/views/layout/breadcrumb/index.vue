<template>
  <div class="breadcrumb fbc">
    <el-breadcrumb class="app-breadcrumb" separator="|">
      <el-breadcrumb-item v-for="(item, index) in levelList" :key="item.path">
        <span class="no-redirect"
          :style="{ color: (item.redirect === 'noredirect' || index == levelList.length - 1) ? '#232323' : '#999999' }">
          {{
            item.meta.title }}
        </span>
      </el-breadcrumb-item>
    </el-breadcrumb>
    <div class="fullScreen fc" @click="postMessage(true)" v-if="!isShowScreen">
      <img src="@/assets/imgs/layout/fullScreen.png" alt="" srcset="">
      <p style="width: 30px;">全屏</p>
    </div>
    <div class="fullScreen fc" @click="postMessage(false)" v-else>
      <img src="@/assets/imgs/layout/fullScreen.png" alt="" srcset="">
      <p style="width: 60px;">退出全屏</p>
    </div>
  </div>
</template>

<script>
import pathToRegexp from 'path-to-regexp'

export default {
  data() {
    return {
      levelList: null,
      isShowScreen: false,
      moduleName: this.$store.getters.moduleName
    }
  },
  watch: {
    $route() {
      this.getBreadcrumb()
    }
  },
  created() {
    this.getBreadcrumb()
    window.addEventListener('message', (event) => {
      this.isShowScreen = event.data.isShowScreen
    })
  },
  mounted() {
    // 监听浏览器刷新
    window.addEventListener('beforeunload', this.handleRefresh)
    if (sessionStorage.getItem('isShowScreen')) {
      this.isShowScreen = sessionStorage.getItem('isShowScreen') === '1'
    }
  },
  beforeDestroy() {
    // 移除 beforeunload 事件监听器
    window.removeEventListener('beforeunload', this.handleRefresh)
  },
  methods: {
    handleRefresh() {
      sessionStorage.setItem('isShowScreen', '0')
    },
    getBreadcrumb() {
      let matched = this.$route.matched.filter((item) => item.name)
      this.levelList = matched.filter((item) => item.meta && item.meta.title)
      let obj = {
        meta: {
          title: this.moduleName
        }
      }
      this.levelList.unshift(obj)
    },
    pathCompile(path) {
      // To solve this problem https://github.com/PanJiaChen/vue-element-admin/issues/561
      const { params } = this.$route
      var toPath = pathToRegexp.compile(path)
      return toPath(params)
    },
    handleLink(item) {
      const { redirect, path } = item
      if (redirect) {
        this.$router.push(redirect)
        return
      }
      this.$router.push(this.pathCompile(path))
    },
    // 给drsp发送事件，改变菜单store，改变是否全屏
    postMessage(isShowScreen) {
      const params = {
        handleName: 'setMenuCollapse',
        isShowScreen
      }
      let preUrl = 'http://localhost:8081'
      const origin = window.location.origin
      if (origin == 'https://tdrsp-elf.imyxg.com') {
        preUrl = 'https://tdrsp-operation.imyxg.com'
      } else if (origin == 'https://drsp-elf.imyxg.com') {
        preUrl = 'https://drsp-operation.imyxg.com'
      }
      this.isShowScreen = isShowScreen
      sessionStorage.setItem('isShowScreen', this.isShowScreen ? '1' : '0')
      window.parent.postMessage(params, '*')
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.fc {
  display: flex;
  align-items: center;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.breadcrumb {
  padding: 16px 0;
}

.app-breadcrumb.el-breadcrumb {
  display: inline-block;
  font-size: 14px;
  width: 100%;
  padding-left: 24px;
  font-size: 16px;
  font-family: PingFangSC-Medium;
  color: #000000;

  .no-redirect {
    color: #97a8be;
    font-weight: bold;
    cursor: text;
  }
}

.fullScreen {
  cursor: pointer;
  margin-right: 20px;

  img {
    width: 24px;
  }

  p {
    margin-left: 4px;
    font-family: PingFangSC-Medium;
    font-size: 14px;
    color: #253044;
    line-height: 20px;
  }
}

/deep/ .el-breadcrumb__separator {
  position: relative;
  top: -1px;
  margin: 0 9px 0 3px;
}
</style>
