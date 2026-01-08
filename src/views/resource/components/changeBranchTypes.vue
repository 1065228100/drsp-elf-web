<template>
  <el-dialog :visible.sync="show" title="切换网点类型" custom-class="contentSettingDialog" width="1000px">
    <div class="distribute-org-wrap" v-loading="loading">
      <div class="tree-wrap">
        <el-tree ref="orgStationRef" node-key="id" current-node-key="id" show-checkbox :data="treeData"
          :highlight-current="true" :props="defaultProps" :expand-on-click-node="false" default-expand-all
          :check-strictly="true" @check="checkChange">
          <span class="custom-tree-node" slot-scope="{ node }">
            <span>{{ node.label }}</span>
          </span>
        </el-tree>
      </div>
      <div class="line"></div>
      <div class="form-wrap">
        <el-form>
          <el-form-item required label="已选机构：">
            <template v-if="tagList.length">
              <div class="tag-wrap">
                <el-tag class="tag-item" style="margin:0 10px 2px 0;" v-for="(item, index) in tagList" :key="index">
                  {{ item.name }}
                </el-tag>
              </div>
            </template>
            <span style="color: #ccc;" v-else>暂未选择机构</span>
          </el-form-item>
          <FormSelect required title="网点类型" placeholder="请选择网点类型" v-model="branchTypeId" :options="branchTypesList" />
        </el-form>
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
import ApiProvider from "@/apis/provider"
import { FormSelect, FormInput } from "@/components/form"

export default {
  name: "changeBranchTypes",
  components: { FormSelect },
  props: {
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
      branchTypeId: '',//网点类型
      tagList: [],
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
      const { result } = await ApiCustomer.customerTree({ source: 'bank' })
      this.treeData = result || []
      this.flattenTreeData = this.flattenTree(this.treeData)
      this.loading = false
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
    //确定提交
    async submit() {
      try {
        console.log(this.branchTypeId);
        if (!this.tagList.length) return this.$message.error('请选择机构')
        if (!this.branchTypeId) return this.$message.error('请选择网点类型')
        this.loading = true
        let customerIds = this.tagList.map(e => e.id)
        let params = {
          customerIds,
          typeCode: this.branchTypeId
        }
        await ApiCustomer.updateBatch(params)
        this.$emit('success')
        this.cancel()
        this.$message.success('切换网点类型成功！')
        this.loading = false
      } catch (err) {
        console.log(err);
        this.$message.error('切换网点类型失败！')
        this.loading = false
      }
    },
    //取消
    cancel() {
      this.show = false
      this.treeData = []
      this.flattenTreeData = []
      this.tagList = []
      this.branchTypeId = ''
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
</style>