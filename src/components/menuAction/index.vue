<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-06-06 11:22:51
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-18 14:47:17
-->
<template>
  <el-dropdown trigger="click" ref="dropdown" class="menuAction">
    <img class="el-dropdown-link" src="@/assets/imgs/menuIcon/table_menu.png" alt srcset>
    <el-dropdown-menu slot="dropdown" custom-class="dropdownMenu">
      <el-container class="sort-container">
        <div class="dropdownWarp">
          <div v-for="(item, index) in menu" :class="item.disabled ? 'disabledMenu' : 'enabledMenu'"
            class="dropdown-item fc" :key="index" @click="emit(item)" v-hasPermission="item.permission">
            <img v-if="item.icon" class="dropdown-item-img" :src="require(`@/assets/imgs/table_menu_${item.icon}.png`)"
              alt srcset>
            <i class="dropdown-item-img" v-if="item.elIcon" :class="`el-icon-${item.elIcon}`"></i>
            <svg-icon class="dropdown-item-img" v-if="item.svgIcon" :name="item.svgIcon"></svg-icon>
            <p class="dropdown-item-label">{{ item.label }}</p>
          </div>
        </div>
      </el-container>
    </el-dropdown-menu>
  </el-dropdown>
</template>

<script>
export default {
  name: 'menuAction',
  components: {},
  props: ['menu', 'scope'],
  data() {
    return {}
  },
  methods: {
    emit(item) {
      if (item.disabled) {
        return
      }
      this.$refs.dropdown.hide()
      setTimeout(() => {
        this.$emit(item.eventName, this.scope)
      }, 0)
    }
  },
  created() { },
  mounted() { }
}
</script>
<style lang='scss' scoped>
.el-dropdown-menu {
  padding: 0;
}

.dropdownWarp {
  background: #ffffff;
  border-radius: 6px;
  box-sizing: border-box;
  padding: 8px 0;

  .dropdown-item {
    height: 34px;
    margin: 0 8px;
    border-radius: 4px;
    padding-right: 20px;

    .dropdown-item-img {
      width: 24px;
      height: 24px;
      margin-left: 10px;
      line-height: 26px;
      text-align: center;
    }

    .dropdown-item-label {
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      line-height: 20px;
      margin-left: 6px;
    }
  }

  .disabledMenu {
    cursor: not-allowed;
    color: #999;
  }

  .enabledMenu {
    color: rgba(34, 34, 34, 0.9);
    cursor: pointer;

    &:hover {
      color: #317dff;
      background: #f0f7ff;
    }
  }
}

.el-dropdown-link {
  cursor: pointer;
  width: 24px;
  padding: 0;
}
</style>