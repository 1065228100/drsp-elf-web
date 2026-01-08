<!--
 * @Descripttion: 选择客户组件，通常在工单列表会使用
 * @Author: hehua
 * @Date: 2023-10-25 16:23:51
 * @LastEditors: hehua
 * @LastEditTime: 2023-10-25 16:51:24
-->
<template>
  <el-drawer
    title="选择客户"
    :visible.sync="drawerVisible"
    direction="rtl"
    :before-close="beforeClose"
    :modal-append-to-body="true"
  >
    <div style="padding: 20px">
      <div class="tree-list" style="height: calc(100vh - 150px); overflow-y: auto">
        <el-tree
          :data="orgStations"
          show-checkbox
          node-key="id"
          ref="orgStationRef"
          :expand-on-click-node="true"
          :props="{ label: 'name' }"
          :check-strictly="true"
          @check-change="checkChange"
          :default-expand-all="false"
        />
      </div>
      <div
        style="
          text-align: right;
          position: absolute;
          bottom: 0;
          right: 0;
          padding: 20px;
          border-top: 1px solid #d2d6db;
          width: 100%;
        "
      >
        <el-button size="small" @click="clearTreeData()">清空</el-button>
        <el-button
          size="small"
          type="primary"
          @click="
            submitTreeData()
            drawerVisible = false
          "
          >确定</el-button
        >
      </div>
    </div>
  </el-drawer>
</template>

<script>
import dataCockpit from '@/apis/dataCockpit'

import ApiCustomer from '@/apis/customer'
export default {
  name: 'chooseClient',
  components: {},
  props: {
    value: [Array],
    customerQueryFlag: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      drawerVisible: false,
      orgStations: [] //客户树
    }
  },
  mounted() {
    this.initTreeData()
  },
  methods: {
    // 初始化树数据
    handleData(tree) {
      tree.forEach((v) => {
        v.name = v.orgName
        v.id = v.orgId
        if (v.children && v.children.length) {
          this.handleData(v.children)
        }
      })
      return tree
    },
    // 获取客户树
    async initTreeData() {
      try {
        if (this.customerQueryFlag) {
          //  客户商查询 获取客户机构树
          const result = await dataCockpit.employeeOrgTreeAPI({
            parentOrgId: this.$store.getters.orgNumId
          })
          this.orgStations = this.handleData([result])
          return
        }
        const { result } = await ApiCustomer.customerTree({ source: 'all' })
        this.orgStations = result
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    // 客户树选择事件
    checkChange(data, checked) {
      this.ckeckedKeys(data, checked)
    },
    // 客户树选择递归事件
    ckeckedKeys(data, checked) {
      if (data.children && data.children.length > 0) {
        for (let i = 0; i < data.children.length; i++) {
          if (!data.children[i].disable) {
            this.$refs.orgStationRef.setChecked(data.children[i].id, checked)
          }
          if (data.children[i].children && data.children[i].children.length > 0) {
            this.ckeckedKeys(data.children[i], checked)
          }
        }
      }
    },
    // 清空按钮清空树节点
    clearTreeData() {
      this.$refs.orgStationRef.setCheckedKeys([])
    },
    beforeClose(done) {
      this.submitTreeData()
      done()
    },
    // 提交
    submitTreeData() {
      let customerIds = this.$refs.orgStationRef.getCheckedKeys()
      this.$emit('input', customerIds)
      this.$emit('change', customerIds)
      this.$emit('submit', customerIds)
    }
  }
}
</script>
<style lang="scss" scoped>
.chooseClient {
}
</style>
