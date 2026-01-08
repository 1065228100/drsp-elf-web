<template>
  <el-dialog :visible.sync="show" title="关联信息化" custom-class="contentSettingDialog" width="600px">
    <div class="distribute-org-wrap" v-loading="loading">
      <div class="tree-wrap">
        <el-tree ref="orgStationRef" node-key="id" current-node-key="id" show-checkbox :data="treeData"
          :highlight-current="true" :props="defaultProps" :expand-on-click-node="false" default-expand-all
          :check-strictly="true" @current-change="treeSelect" @check="checkChange">
          <span class="custom-tree-node" slot-scope="{ node }">
            <span>{{ node.label }}</span>
          </span>
        </el-tree>
      </div>
      <div class="line"></div>
      <div class="form-wrap">
        <div class="tag-wrap">
          <el-tag class="tag-item" style="margin:0 10px 2px 0;" v-for="(item, index) in tagList" :key="index">
            {{ item.name }}
          </el-tag>
        </div>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button :disabled="loading" @click="cancel()" size="small">取消</el-button>
      <el-button :disabled="loading" type="primary" @click="submit()" size="small">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import ApiCustomer from "@/apis/customer"
import ApiServiceProvider from "@/apis/serviceProvider"
import ApiProvider from "@/apis/provider"
export default {
  props: {
    // 服务商信息
    info: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      loading: false,
      show: false,
      treeData: [],
      flattenTreeData: [],//平铺的树
      defaultProps: {
        children: "children",
        label: "name",
        id: "id",
      },
      tagList: []
    };
  },
  methods: {
    //初始化
    init() {
      this.getOrgTree()
      this.show = true
    },
    // 获取机构
    async getOrgTree() {
      this.loading = true
      const res = await ApiCustomer.providerChildTree()
      this.treeData = res.result || []
      this.flattenTreeData = this.flattenTree(this.treeData)
      this.getUsedOrg()
    },
    // 获取已被分配的机构
    async getUsedOrg() {
      try {
        this.loading = true
        const { providerIds } = await ApiProvider.getConfigModuleInfo({ moduleType: 'INFORMATIZATION' })
        this.tagList = this.flattenTreeData.filter(item => providerIds.includes(item.id))
        this.$refs.orgStationRef.setCheckedKeys(providerIds)
        this.loading = false
      } catch (error) {
        this.loading = false
      }
    },
    //平铺树
    flattenTree(data) {
      let list = []
      let stack = JSON.parse(JSON.stringify(data))
      while (stack.length) {
        // 栈顶结点出栈
        let node = stack.pop()
        list.push(node)
        if (node.children && node.children.length) {
          // 将候选顶点入栈，进行下一次循环
          stack.push(...node.children)
        }
      }
      return list
    },
    // 客户树选择事件 --2024-05-10更换逻辑
    checkChange(data, checked) {
      const myOrg = this.tagList.map(v => v.id)
      const Index = myOrg.indexOf(data.id)
      if (Index !== -1) {
        this.tagList.splice(Index, 1)
      } else {
        this.checkedKeys(data, checked)
      }
    },
    // 客户树选择递归事件 --2024-05-10更换逻辑
    checkedKeys(data, checked) {
      const myOrg = this.tagList.map(v => v.id)
      const Index = myOrg.indexOf(data.id)
      if (Index == -1) {
        this.tagList.push({ ...data })
        this.$refs.orgStationRef.setChecked(data.id, checked)
      }
      if (data.children && data.children.length) {
        data.children.forEach(v => {
          !v.disabled && this.checkedKeys(v, checked)
        })
      }
    },
    // 组织机构切换
    treeSelect(data) {
      this.$emit("selectOrg", data);
    },
    //确定提交
    async submit() {
      try {
        let providerIds = this.tagList.map(e => e.id)
        let params = { moduleConfigs: [{ moduleType: 'INFORMATIZATION', providerIds, memo: '' }] }
        await ApiProvider.providerConfigModuleSetting(params)
        this.$emit('success')
        this.cancel()
        this.$message.success('信息化关联成功！')
      } catch (err) {
        this.$message.error('信息化关联失败！')
      }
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
<style lang='scss' scoped>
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

    .tag-warp {
      padding-top: 20px;
    }
  }
}

/deep/ .el-dialog__body {
  height: 60vh;
  overflow-y: auto;
  flex: none;
  padding: 0;
}

.tag-wrap {
  padding-top: 20px;
}
</style>