<template>
  <div class="app-container main-page service-station-page contentSetting">
    <OrgTree ref="orgTree" @selectOrg="selectOrg" placeholder="机构名称"></OrgTree>
    <div class="page-content">
      <tablePage ref="tablePage" :isReadyConfirm='isReadyConfirm' :isCreator="isCreator" />
    </div>
  </div>
</template>

<script>
import OrgTree from "@/components/orgTree/childTreeIndex"
import tablePage from './tablePage'
import ApiUser from '@/apis/user'
export default {
  name: 'serviceStation',
  components: { OrgTree, tablePage },
  data() {
    return {
      isCollapse: false
    }
  },
  props: ['isReadyConfirm', 'isCreator'],
  activated() {
    if (this.$refs.tablePage.listQuery.customerId) {
      this.$refs.tablePage.queryList()
    }
  },
  methods: {
    async selectOrg(node) {
      this.$refs.tablePage.listQuery.customerId = node.id
      if (this.isCreator && !this.$refs.tablePage.listQuery.creator) {
        const res = await ApiUser.userInfo()
        this.userInfo = res
        this.$refs.tablePage.listQuery.creator = res.userId
      }
      this.$refs.tablePage.queryList()
    },
    changeCollapse() {
      this.isCollapse = true
    },
    changeCollapseToFalse() {
      this.$refs.orgStations.isCollapse = false
      this.isCollapse = false
    }
  }
}
</script>

<style scoped lang="scss">
.service-station-page {
  padding: 0;
  overflow: hidden;
  position: relative;
  display: flex;

  .page-content {
    position: relative;
    flex: 1;
    padding: 0;
    height: calc(100vh - 58px);
    overflow-y: auto;
    transition: margin .3s ease;
  }
}

.orgtree-collapse {
  height: 24px;
  background: #ffffff;
  border-radius: 100px 0px 0px 100px;
  border: 1px solid #dfe0e4;
  position: absolute;
  top: 120px;
  left: 260px;
  z-index: 99;
  cursor: pointer;
  transition: all 0.3s;

  img {
    width: 16px;
  }

  transition: left .3s ease;
  /* 定义过渡效果 */
  width: 0;
  overflow: hidden;
  border-right: none;
}

.orgtree-collapse-active {
  width: 24px;
  left: 0;
  border-radius: 0 100px 100px 0px;
  border-left: none;

  img {
    transform: rotate(180deg);
  }
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
