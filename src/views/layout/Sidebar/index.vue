<template>
  <div class="layout--menu sidebar flow-hide-x menus-wrap" :class="sidebarOpen?'openMenu':'hideMenu'">
    <div class="menu-title fbc">
      <p class="title" v-if="sidebarOpen">{{appName}}</p>
      <div class="collapsebtn fcc" @click="toggleSide()">
        <i :class="[!sidebarOpen ? 'el-icon-s-unfold' : 'el-icon-s-fold']"></i>
      </div>
    </div>
    <el-scrollbar class='scrollbar--wrap'>
      <el-menu
        :default-active="activeMenu"
        class="el-menu-vertical-demo"
        :background-color="theme.sideBack"
        :text-color="theme.sideColor"
        :active-text-color="theme.sideActiveColor"
        :collapse="!sidebar.opened"
        mode="vertical"
        :unique-opened="true"
      >
        <template v-for="route in permissionRoutes">
          <sidebar-item :key="route.path" :item="route" :base-path="route.path"/>
        </template>
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script>
import SidebarItem from './SidebarItem'
import { mapGetters } from 'vuex'
export default {
  name: 'Sidebar',
  components: { SidebarItem },
  mounted() {},
  computed: {
    theme: function() {
      return this.$store.state.app.theme
    },
    appName: function() {
      return this.$store.getters.moduleName
    },
    sidebar: function() {
      return this.$store.state.app.sidebar
    },
    sideWidth: function() {
      return this.$store.state.app.sideWidth
    },
    permissionRoutes: function() {
      return this.$store.getters.userTree
    },
    activeMenu() {
      const route = this.$route
      const { meta, path } = route
      if (meta.activeMenu) {
        return meta.activeMenu
      }
      return path
    },
    ...mapGetters(['sidebarOpen'])
  },
  methods: {
    toggleSide: function() {
      this.$store.dispatch('toggleSideBar')
    }
  }
}
</script>

<style scoped lang='scss'>
.scrollbar--wrap {
  height: calc(100% - 64px);
}


.layout--menu {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  // padding: 0 8px;
  position: relative;
  // padding-top: 10px;
  background: #001629;
  overflow: auto;
  border-right: none;
  width: 200px;
  max-width: 200px;
  transition: all 0.3s;
  .fbc {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .fcc {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .collapsebtn {
    width: 64px;
    height: 64px;
    cursor: pointer;
  }

  .menu-title {
    font-size: 16px;

    .title {
      width: 100px;
      min-width: 150px;
      transition: none;
      padding-left: 16px;
      font-size: 17px;
    font-family: PingFangSC-Medium;
      color: #ffffff;
      line-height: 24px;
    }

    i {
      color: #909399;
      font-size: 18px;
      font-weight: 200;
    }
  }
}

.menus-wrap-active {
  width: 64px;
  min-width: 64px;
  max-width: 64px;
}

::v-deep .el-menu {
  border-right: none;
}

.sidebar-menu {
  // height: calc(100vh - 52px);
  // overflow-y: auto;
  // background-color: rgb(0, 21, 41);
  // // width: 180px !important;
  // width: 100%;
  // border-right: none;
  // box-shadow: 2px 0 6px rgba(0, 21, 41, .35);
  // transition: all .3s;

  .menu-title {
    font-size: 16px;

    .title {
      width: 100px;
      min-width: 100px;
      transition: none;
      padding-left: 16px;
      font-size: 17px;
    font-family: PingFangSC-Medium;
      color: #ffffff;
      line-height: 24px;
    }

    i {
      color: #909399;
      font-size: 18px;
      font-weight: 200;
    }
  }
}

.menus-wrap:not(.menus-wrap-active) {
  ::v-deep .el-menu-item {
    background-color: #317dff;
    border-radius: 4px;
    min-width: auto;
    margin: 3px 8px;
    box-sizing: border-box;
    height: 40px;
    line-height: 40px;
  }

  // ::v-deep .el-menu-item.is-active {
  //   background-color: #0a2a47 !important;
  //   color: #fff;
  // }

  ::v-deep .el-submenu__title {
    margin: 0 0px;
  }
}

.menuIcon {
  width: 24px !important;
  height: 24px !important;
}

.menuSpan {
  font-size: 14px;
    font-family: PingFangSC-Medium;
  line-height: 20px;
  margin-left: 8px;
}

.el-menu--inline {
  .el-menu-item {
    height: 40px;
    line-height: 40px;
    padding-left: 46px !important;
  }
}

/deep/ .el-submenu__title {
  height: 40px;
  line-height: 35px !important;
  .menuSpan {
    font-weight: 400;
  }
}

::v-deep {
  .menus-wrap:not(.menus-wrap-active) .el-menu-item {
    border-radius: 4px;
    min-width: auto;
    margin: 3px 8px;
    box-sizing: border-box;
    height: 40px;
    line-height: 40px;
  }
}
.openMenu {
  width: 200px;
}
.hideMenu {
  width: 64px;
}
</style>
