<template>
  <div class="app-container main-page">
    <div class="menu-operation-line">
      <div class="page-menu">
        <template v-for="(item, index) in pageMenus">
          <div
            class="page-menu-item"
            @click="changeActive(item.key)"
            :class="{ active: activeKey === item.key }"
            :key="index"
          >
            {{ item.label }}
          </div>
        </template>
      </div>
      <div class="operation-box">
        <el-button
          type="primary"
          size="small"
          v-if="activeKey === '1'"
          @click="outsourceRecord(activeKey)"
          v-hasPermission="'createPersonOutsource'"
        >
          个人外包商备案
        </el-button>
        <el-button
          type="primary"
          size="small"
          v-if="activeKey === '2'"
          @click="outsourceRecord(activeKey)"
          v-hasPermission="'createClientOutsource'"
        >
          企业外包商备案
        </el-button>
      </div>
    </div>
    <div class="page-content">
      <div v-if="activeKey === '1'">
        <outsource-table-list />
      </div>
      <div v-if="activeKey === '2'">
        <outsource-table-list type="enterprise" />
      </div>
    </div>
  </div>
</template>

<script>
import OutsourceTableList from './components/outsourceTableList'
const pageMenus = [{ index: 0, label: '个人外包商', key: '1' }, { index: 1, label: '企业外包商', key: '2' }]

export default {
  name: 'outsourceRecord',
  components: { OutsourceTableList },
  data() {
    return {
      pageMenus
    }
  },
  computed: {
    activeKey() {
      return this.$route.query.activeKey || '1'
    }
  },
  methods: {
    changeActive(key) {
      if (key !== this.activeKey) {
        this.$perHistory.replace({ key: this.$pathKeys.OutsourceRecord, query: { activeKey: key } })
      }
    },
    /**
     * @author: huimingchen, 2020-05-13
     * des: 外包商备案
     */
    outsourceRecord(activeKey) {
      if (activeKey === '1') {
        this.$perHistory.push(this.$pathKeys.PersonOutsourceAddEdit)
      } else {
        this.$perHistory.push(this.$pathKeys.ClientOutsourceAddEdit)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.app-container {
  padding: 10px;
  .menu-operation-line {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #ddd;
    .page-menu {
      height: 45px;
      /*padding: 5px 0;*/
      display: flex;
      .page-menu-item {
        margin: 0 30px;
        font-weight: bold;
        padding: 0 15px;
        font-size: 15px;
        height: 45px;
        cursor: pointer;
        line-height: 45px;
        &.active {
          color: #1890ff;
          border-bottom: 2px solid #1890ff;
        }
      }
    }
    .operation-box {
      padding-right: 30px;
    }
  }
  .page-content {
    padding: 10px 25px;
  }
}
</style>
