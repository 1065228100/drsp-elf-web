<template>
  <div class="distribute-org-wrap">
    <div class="tree-wrap">
      <div class="fws-name module">
        <div class="label">服务商：</div>
        <el-input :disabled="true" class="search-input" v-model="info.name" clearable />
      </div>
      <div class="orgtree-action module">
        <div class="label">选择机构：</div>
        <el-input class="search-input" placeholder="请输入机构名称" v-model="filterText" suffix-icon="el-icon-search"
          clearable />
      </div>
      <el-tree ref="orgStationRef" node-key="orgId" current-node-key="orgId" show-checkbox :data="treeData"
        :highlight-current="true" :props="defaultProps" :expand-on-click-node="false" :default-expanded-keys="[orgId]"
        :check-strictly="true" :filter-node-method="filterNode" @current-change="treeSelect" @check="checkChange">
        <span class="custom-tree-node" slot-scope="{ node }">
          <span>{{ node.label }}</span>
        </span>
      </el-tree>
    </div>
    <div class="line"></div>
    <div class="form-wrap">
      <div class="tag-wrap">
        <el-tag class="tag-item" style="margin:0 10px 4px 0;" v-for="(item, index) in tagList" :key="index">
          {{ item.orgName }}
        </el-tag>
      </div>
      <!-- <form-content
        class="form-content"
        ref="setformContent"
        :formTitle="setInfoFormTitle"
        :formData="setInfoFormData"
        formLabelWidth="80px"
      >
        <template slot="approvalOrgId">
          <org-cascader
            :value="setInfoFormData.approvalOrgId"
            @input="changeApprovalOrg"
            :width="400"
            class="cascader-box"
            :show-all-levels="false"
            collapse-tags
            clearable
            ref="orgCascader"
            placeholder="请选择审批机构"
            :orgId="orgId"
            :filterId="filterId"
          />
        </template>
      </form-content> -->
    </div>
  </div>
</template>

<script>
import ApiBaseInfo from "@/apis/baseInfo"
import ApiServiceProvider from "@/apis/serviceProvider"
import ApiFilingApply from "@/apis/filingApply"
import orgCascader from "@/components/orgCascader";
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
      filterText: '',
      orgName: '',
      treeData: [],
      defaultProps: {
        children: "children",
        label: "orgName",
        id: "orgId",
      },
      orgId: this.$store.getters.orgNumId,
      tagList: []
    };
  },

  created() {
    this.getOrgTree()
    // this.getRoleList()
    this.getUsedOrg()
  },
  watch: {
    filterText(val) {
      this.$refs.orgStationRef.filter(val)
    }
  },
  components: { orgCascader },

  computed: {

  },

  methods: {
    // 设置节点为disabled
    disableNodes(disabledOrgList) {
      const disableNodeRecursively = (treeData) => {
        treeData.forEach(node => {
          if (disabledOrgList.includes(node.orgId)) {
            this.$set(node, 'disabled', true)
            node.disabled = true;  // 禁用节点
            console.log('disableNodes', node)
          }
          if (node.children) {
            disableNodeRecursively(node.children);  // 递归处理子节点
          }
        });
      };

      disableNodeRecursively(this.treeData);
      console.log('treeData', this.treeData)
    },
    // 获取已被分配的机构
    getUsedOrg() {
      ApiServiceProvider.externalServiceProviderOrgList().then(res => {
        console.log('getUsedOrg', res)
        let list = res || []
        // 分配给我的机构
        let myOrg = list.filter(item => item.externalProviderId == this.info.id) || []
        this.tagList = myOrg || []
        myOrg = myOrg.map(item => item.orgId)
        // 分配给其他服务商的机构
        let otherOrg = list.filter(item => item.externalProviderId != this.info.id) || []
        otherOrg = otherOrg.map(item => item.orgId)
        console.log('myOrg', myOrg)
        console.log('otherOrg', otherOrg)
        this.$refs.orgStationRef.setCheckedKeys(myOrg)
        // this.disableNodes(otherOrg)
      })
    },
    // 树节点模糊搜索
    filterNode(value, data) {
      if (!value) {
        return true;
      }
      return data.orgName.indexOf(value) !== -1;
    },
    // 客户树选择事件 --2024-05-10更换逻辑
    checkChange(data, checked) {
      const myOrg = this.tagList.map(v => v.orgId)
      const Index = myOrg.indexOf(data.orgId)
      if (Index !== -1) {
        this.tagList.splice(Index, 1)
      } else {
        this.checkedKeys(data, checked)
      }
    },
    // 客户树选择递归事件 --2024-05-10更换逻辑
    checkedKeys(data, checked) {
      const myOrg = this.tagList.map(v => v.orgId)
      const Index = myOrg.indexOf(data.orgId)
      if (Index == -1) {
        this.tagList.push({ ...data })
        this.$refs.orgStationRef.setChecked(data.orgId, checked)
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
      // this.orgId = data.orgId;
      // this.$store.commit("setGlobalOrgId", { orgId: data.orgId });
    },
    async getOrgTree() {
      // this.$httpServer
      // .orgAllChildrenTree({ parentOrgId: this.userInfo.orgId })
      // .then(res => {
      //   if (res.code == 0) {
      //     this.treeData = res.data ? [res.data] : [];
      //     this.orgId = this.treeData[0].orgId;
      //     this.$emit("selectOrg", this.orgId);
      //     this.$nextTick(() => {
      //       this.$refs.tree.setCurrentKey(this.orgId);
      //     });
      //   }
      // });
      this.orgId = this.orgId; // 'value'
      const params = { parentOrgId: this.orgId }
      // console.log('getOrgAllChildrenTree-params', params, this.orgId)
      const res = await ApiFilingApply.orgAlltree(params)
      // const res = await this.$httpServer.orgAllChildrenTree(params)
      // if (res.code == 0) {
      this.treeData = res ? [res] : []
    },
    // 获取角色列表
    async getRoleList() {
      // this.btnLoading = true
      // let reqData = Object.assign({}, this.pageInfo, this.searchInfo)
      // console.log('reqData', reqData, this.searchInfo)
      await ApiBaseInfo.roleList().then((res) => {
        // res.result.forEach(item => {
        //   item.orderDesc = item.orderDesc.replace(/\n/g, "<br>");
        // })
        let roleList = res || []
        roleList = roleList.map(e => {
          return {
            label: e.roleName,
            data: e.roleId
          }
        })
        console.log('roleList', roleList)
        this.$formDesDyn(this.setInfoFormTitle, 'approvalRoleIdList', roleList);
      })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    // changeApprovalOrg(data) {
    //   this.setInfoFormData.approvalOrgId = data;
    // },
    // 新增/编辑-确认
    layerConfirm() {
      console.log('this.infoFormData', this.setInfoFormData)
      // if (!this.tagList || this.tagList.length == 0) {
      //   this.$message.error('请先选择机构!')
      //   return
      // }
      let orgIdList = this.tagList.map(e => {
        return e.orgId
      })
      let reqData = {
        serviceProviderId: this.info.id,
        orgIds: orgIdList
      }
      console.log('reqData', reqData)
      ApiServiceProvider.externalServiceProviderOrgBind(reqData).then((res) => {
        console.log('externalServiceProviderOrgBind', res)
        this.$emit('success')
        this.$message({
          message: '提交成功！',
          type: 'success',
        })
      }).catch((err) => {
        console.log('err', err)
        this.$message.error('提交失败！')
      })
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
    padding-right: 20px;
    max-width: 50%;
    overflow: auto;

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
  }
}
</style>