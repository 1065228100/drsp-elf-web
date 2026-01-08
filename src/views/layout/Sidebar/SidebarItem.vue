<template>
  <div v-if="!hiddenItem(item)" class="menu-wrapper">
    <template v-if="hideSubMenu">
      <app-link :to="basePath">
        <el-menu-item :index="basePath"
          :class="(item.meta && (item.meta.icon || item.meta.svgIcon)) ? 'menuItem-hasIcon' : ''">
          <i v-if="item.meta && item.meta.icon" class="iconfont side-icon" :class="item.meta && item.meta.icon"></i>
          <svg-icon class="svgMenuIcon" :icon-class="`${item.meta.svgIcon}_${getActiveType(basePath)}`"
            v-if="item.meta && item.meta.svgIcon" />
          <span slot="title" :style="{ color: getColor(item) }">{{ item.menuName }}</span>
        </el-menu-item>
      </app-link>
    </template>
    <el-submenu v-else ref="subMenu" :index="resolvePath(item.path)" popper-append-to-body>
      <template slot="title">
        <i v-if="item.meta && item.meta.icon" class="iconfont side-icon" :class="item.meta && item.meta.icon"
          :title="item.menuName"></i>
        <svg-icon class="svgMenuIcon" :icon-class="`${item.meta.svgIcon}_${getActiveTypeChild(item)}`"
          v-if="item.meta && item.meta.svgIcon" />
        <span class="menuSpan" slot="title">{{ item.menuName }}</span>
      </template>

      <sidebar-item v-for="(child, index) in item.children" :key="child.path + index" :item="child"
        :base-path="resolvePath(child.path)" class="nest-menu" :is-nest="true" />
    </el-submenu>
  </div>
</template>

<script>
import path from 'path'
import AppLink from './Link'

export default {
  name: 'SidebarItem',
  components: { AppLink },
  props: {
    // route object
    item: {
      type: Object,
      required: true
    },
    basePath: {
      type: String,
      default: ''
    }
  },
  mounted() { },
  data() {
    this.onlyOneChild = null
    return {}
  },
  computed: {
    hideSubMenu() {
      return this.showSubLength === 0 || (this.showSubLength === 1 && this.item.extendHidden)
    },
    showSubLength() {
      let children = this.item.children || []
      const showingChildren = children.filter((item) => {
        return !item.hidden && !item.meta.hidden
      })
      return showingChildren.length
    },
    sidebarOpen() {
      return this.$store.getters.sidebarOpen
    }
  },
  methods: {
    getActiveType(path) {
      return this.$route.path == path ? 'on' : 'off'
    },
    getActiveTypeChild(item) {
      let childPathList = item.children.map((x) => {
        return x.fullPath
      })
      return childPathList.includes(this.$route.path) ? 'on' : 'off'
    },
    getColor(item) {
      if (this.basePath == '/repairOrder/orderCreate' && this.$route.path == '/repairOrder/orderCreate/create') {
        return 'rgb(64, 158, 250)'
      }
    },
    hiddenItem(item) {
      return item.hidden || (item.meta && item.meta.hidden)
    },
    linkTo: function () {
      if (this.$router.currentRoute && this.$router.currentRoute.path !== this.basePath) {
        this.$router.replace({
          path: this.basePath
        })
      }
    },
    resolvePath(routePath) {
      return path.resolve(this.basePath, routePath)
    }
  }
}
</script>
<style scoped lang='scss'>
// .nest-menu li {
//   background-color: #1f2d3d !important;
// }
.el-menu-item {
  border-radius: 4px;
  min-width: auto;
  margin: 3px 8px;
  box-sizing: border-box;
  height: 40px !important;
  line-height: 39px !important;
  min-width: unset !important;
}

.el-menu-item:hover {
  background-color: #263445 !important;
}

.el-menu-item.is-active {
  background-color: #0a2a47 !important;
  color: #fff !important;

  .menuSpan {
    color: #fff !important;
  }
}

.el-submenu.is-active .el-submenu__title .menuSpan {
  font-family: PingFangSC-Medium;
  color: #fff !important;
}

.el-submenu.is-active .el-submenu__title {
  .side-icon {
    color: #fff !important;
  }
}

.el-submenu.is-active .el-submenu__title {
  .menuSpan {
    font-family: PingFangSC-Medium;
    color: #fff;
    line-height: 39px;
  }
}

.el-menu-item {
  height: 40px;
  line-height: 39px;
  padding-left: 46px !important;
}

.side-icon {
  padding-right: 10px;
  position: relative;
  top: 1px;
  color: #b7c0cd;
}

.menuSpan {
  font-size: 14px;
  font-family: PingFangSC-Regular, PingFang SC;
  line-height: 39px;
  color: rgb(183, 192, 205);
}

.menuItem-hasIcon {
  padding-left: 12px !important;
}

.svgMenuIcon {
  width: 24px !important;
  height: 24px !important;
  margin-right: 6px;
}
</style>
