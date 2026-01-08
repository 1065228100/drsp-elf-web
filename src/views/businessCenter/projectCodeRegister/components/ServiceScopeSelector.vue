<template>
  <el-dialog
    :visible.sync="show"
    :title="title"
    custom-class="contentSettingDialog"
    width="1000px"
    :before-close="() => cancel()"
    append-to-body
  >
    <div class="distribute-org-wrap" v-loading="loading">
      <div class="tree-wrap">
        <el-tree
          ref="orgStationRef"
          node-key="id"
          current-node-key="id"
          show-checkbox
          :data="treeData"
          :highlight-current="true"
          :props="defaultProps"
          :expand-on-click-node="false"
          default-expand-all
          :check-strictly="true"
          @check="checkChange"
        >
          <!-- <span class="custom-tree-node" slot-scope="{ node }">
              <span>{{ node.label }}</span>
              <div>
                <el-button type="text" size="mini" @click="selectAll(node)" style="padding-right: 2px">全选</el-button>
                <el-button type="text" size="mini" @click="unselectAll(node)" style="padding-right: 10px">取消</el-button>
              </div>
            </span> -->
          <div class="custom-tree-node fbc" style="width: 100%" slot-scope="{ node }">
            <p class="row-1" style="max-width: 300px">{{ node.label }}</p>
            <div>
              <el-button type="text" size="mini" @click="selectAll(node)" style="padding-right: 2px">全选</el-button>
              <el-button type="text" size="mini" @click="unselectAll(node)" style="padding-right: 10px">取消</el-button>
            </div>
          </div>
        </el-tree>
      </div>
      <div class="line"></div>
      <div class="form-wrap">
        <el-form>
          <el-form-item required label="已选机构：">
            <template v-if="tagList.length">
              <div class="tag-wrap">
                <el-tag class="tag-item" style="margin: 0 10px 2px 0" v-for="(item, index) in tagList" :key="index">
                  {{ item.name }}
                </el-tag>
              </div>
            </template>
            <span style="color: #ccc" v-else>暂未选择机构</span>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <span slot="footer" class="dialog-footer" v-if="!isView">
      <el-button :disabled="loading" @click="cancel()" size="small">取消</el-button>
      <el-button :disabled="loading" type="primary" @click="submit()" size="small">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import ApiInspection from '@/apis/inspection'
import { FormSelect } from '@/components/form'
import dataCockpit from '@/apis/dataCockpit'

export default {
  name: 'changeBranchTypes',
  components: { FormSelect },
  props: {
    title: {
      type: String,
      default: '选择机构'
    },
    // 服务商信息
    info: {
      type: Object,
      default: () => {
        return {}
      }
    },
    branchTypesList: {
      type: Array,
      default: () => {
        return []
      }
    },
    customerTenantId: {
      type: Array,
      default: []
    }
  },
  data() {
    return {
      loading: false,
      show: false,
      treeData: [],
      flattenTreeData: [], //平铺的树
      defaultProps: {
        children: 'children',
        label: 'name',
        id: 'id'
      },
      tagList: [],
      customerId: '',
      customerIds: [], //当前选择的客户范围ids
      isView: false //是否为查看
    }
  },
  computed: {},
  methods: {
    unselectAll(node) {
      // 取消选中当前节点及其子节点
      this.uncheckNodeAndChildren(node.data)
      // 从已选列表中移除当前节点及其子节点
      const removeIds = this.getNodeAndChildrenIds(node.data)
      this.tagList = this.tagList.filter((item) => !removeIds.includes(item.id))
    },
    // 递归取消选中节点及其子节点
    uncheckNodeAndChildren(data) {
      this.$refs.orgStationRef.setChecked(data.id, false)
      if (data.children && data.children.length) {
        data.children.forEach((child) => {
          this.uncheckNodeAndChildren(child)
        })
      }
    },
    selectAll(node) {
      // 选中当前节点
      this.$refs.orgStationRef.setChecked(node.data.id, true)
      // 递归选中所有未禁用的子节点
      this.checkedKeys(node.data, true)
    },
    // 获取节点及其子节点的所有ID
    getNodeAndChildrenIds(data) {
      let ids = [data.id]
      if (data.children && data.children.length) {
        data.children.forEach((child) => {
          ids = ids.concat(this.getNodeAndChildrenIds(child))
        })
      }
      return ids
    },
    //选择巡检范围初始化 - 外部调用接口，可全局搜索
    init(customerId, customerIds) {
      this.customerId = customerId
      this.customerIds = customerIds || []
      this.getOrgTree()
      this.show = true
    },
    //查看巡检范围初始化（去掉确定，禁用选择） - 外部调用接口，可全局搜索
    viewInit(customerId, customerIds, customerQueryFlag) {
      this.isView = true
      this.customerId = customerId
      this.customerIds = customerIds || []
      this.getOrgTree(customerQueryFlag)
      this.show = true
    },
    // 获取机构
    async getOrgTree(customerQueryFlag) {
      this.loading = true
      let result
      if (customerQueryFlag) {
        //  客户商查询 获取客户机构树
        const res = await dataCockpit.employeeOrgTreeAPI({
          parentOrgId: this.$store.getters.orgNumId
        })
        result = [res]
      } else {
        // 服务商获取机构树
        const res = await ApiInspection.getTreeWithCustomerTenant({ customerTenantId: this.customerId })
        result = res.result
      }

      const _this = this
      function handleData(tree) {
        tree.forEach((v) => {
          if (customerQueryFlag) {
            // 获取服务商机构树
            v.id = v.orgId
            v.name = v.orgName
          }
          //   if (_this.isView) {
          //     v.disabled = true
          //   } else {
          //     delete v.disabled
          //     v.disabled = !v.syncStatus
          //   }
          if (v.children && v.children.length) {
            handleData(v.children)
          }
        })
        return tree
      }
      this.treeData = handleData(result || [])
      this.flattenTreeData = this.flattenTree(this.treeData)
      this.loading = false
    },
    //平铺树
    flattenTree(data) {
      let list = []
      let stack = JSON.parse(JSON.stringify(data))
      while (stack.length) {
        let node = stack.pop()
        if (this.customerIds.includes(node.id)) {
          this.$nextTick(() => {
            this.$refs.orgStationRef.setChecked(node.id, true)
            this.tagList.push({ ...node })
          })
        }

        list.push(node)
        if (node.children && node.children.length) {
          stack.push(...node.children)
        }
      }
      return list
    },
    // 客户树选择事件 --2024-05-10更换逻辑
    checkChange(data, checked) {
      const myOrg = this.tagList.map((v) => v.id)
      const Index = myOrg.indexOf(data.id)
      if (Index !== -1) {
        this.tagList.splice(Index, 1)
      } else {
        this.checkedKeys(data, checked)
      }
    },
    // 客户树选择递归事件 --2024-05-10更换逻辑
    checkedKeys(data, checked) {
      const myOrg = this.tagList.map((v) => v.id)
      const Index = myOrg.indexOf(data.id)
      if (Index == -1) {
        this.tagList.push({ ...data })
        this.$refs.orgStationRef.setChecked(data.id, checked)
      }
      if (data.children && data.children.length) {
        data.children.forEach((v) => {
          !v.disabled && this.checkedKeys(v, checked)
        })
      }
    },
    //确定提交
    async submit() {
      try {
        if (!this.tagList.length) return this.$message.error('请选择机构')
        let customerIds = this.tagList.map((e) => e.id)
        this.$emit('submit', customerIds)
        this.$emit('update:customerTenantId', customerIds)
        this.cancel()
      } catch (err) {}
    },
    //取消
    cancel() {
      this.show = false
      this.treeData = []
      this.flattenTreeData = []
      this.tagList = []
    }
  }
}
</script>
<style lang="scss" scoped>
.distribute-org-wrap {
  display: flex;
  align-items: stretch;

  .line {
    width: 1px;
    background-color: #e5e5e5;
  }

  .tree-wrap {
    flex: 1;
    max-width: 50%;
    height: 60vh;
    overflow: auto;
    box-sizing: border-box;
    padding: 20px 20px 0 20px;

    .module {
      display: flex;
      align-items: center;
      margin-bottom: 16px;

      .label {
        width: 110px;
      }
    }
  }

  .form-wrap {
    flex: 1;
    padding-left: 20px;
    max-width: 50%;
    overflow: auto;
    padding-top: 20px;
  }
}

/deep/ {
  .el-dialog__body {
    height: 60vh;
    overflow-y: auto;
    flex: none;
    padding: 0;
  }

  input {
    height: 32px;
    line-height: 32px;
  }

  .icon {
    line-height: 32px;
  }

  .el-select .el-input .el-select__caret {
    line-height: 32px;
  }

  .el-form-item__label {
    line-height: 32px;
  }
}

/deep/ .el-form-item__content {
  line-height: 33px;
}
</style>
