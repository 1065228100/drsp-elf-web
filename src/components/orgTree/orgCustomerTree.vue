<!--
 * @Descripttion: 站点架构和网点架构合并
 * @Author: hehua
 * @Date: 2024-07-08 10:14:55
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-25 17:05:18
-->
<template>
  <div class="orgCustomerTree">
    <el-tabs v-if="!isCollapse" v-model="tabActive" @tab-click="handleClick">
      <el-tab-pane label="站点架构" name="org" />
      <el-tab-pane label="网点架构" name="customer" />
    </el-tabs>
    <div v-show="tabActive === 'org'">
      <OrgTree
        class="treeBox"
        ref="orgTree"
        :showTag="showTag"
        @selectOrg="selectOrg"
        @onCollapse="changeCollapse"
        placeholder="站点名称"
      />
    </div>
    <div v-show="tabActive === 'customer'">
      <CustomerTree
        class="treeBox"
        ref="customerTree"
        :showTag="showTag"
        @selectCustomer="selectCustomer"
        @onCollapse="changeCollapse"
        placeholder="网点名称"
      />
    </div>
  </div>
</template>

<script>
import OrgTree from './childTreeIndex.vue'
import CustomerTree from './customerTree.vue'

export default {
  name: 'OrgCustomerTree',
  components: { OrgTree, CustomerTree },
  props: {
    showTag: {
      type: Boolean,
      default: () => {
        return false
      }
    }
  },
  data() {
    return {
      tabActive: 'org',
      isCollapse: false,
      orgData: {},
      customerData: {}
    }
  },
  methods: {
    //先赋值的写法是防止切换后，空值的情况
    selectOrg(e) {
      this.orgData = e
      if (this.tabActive === 'org') {
        this.$emit('selectOrg', this.orgData)
      }
    },
    selectCustomer(e) {
      this.customerData = e
      if (this.tabActive === 'customer') {
        this.$emit('selectCustomer', this.customerData)
      }
    },
    changeCollapse(isCollapse) {
      this.isCollapse = isCollapse
      this.$refs.orgTree.isCollapse = isCollapse
      this.$refs.customerTree.isCollapse = isCollapse
      // echarts重新绘制
      this.$emit('changeCollapse')
    },
    handleClick() {
      if (this.tabActive === 'org') {
        this.$emit('selectOrg', this.orgData)
      } else {
        this.$emit('selectCustomer', this.customerData)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
/deep/ {
  .el-tabs__header {
    margin-bottom: 0;
    margin-top: 15px;
    padding-left: 18px;
    border-bottom: 1px solid #eeeeee;
  }

  .el-tabs__nav-wrap::after {
    background-color: transparent;
  }
}

.treeBox {
  padding: 10px 0 0 !important;
  border-right: none !important;
}

.orgCustomerTree {
  border-right: 1px solid #eceef5;
}
</style>
