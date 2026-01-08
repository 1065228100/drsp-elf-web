<template>
  <div class="batch-approval-wrap">
    <div class="tree-wrap">
      <PageTitle :title="`选择机构`"></PageTitle>
      <el-tree ref="orgStationRef" node-key="orgId" current-node-key="orgId" show-checkbox :data="treeData"
        :highlight-current="true" :props="defaultProps" :expand-on-click-node="false" :default-expanded-keys="[orgId]"
        :check-strictly="true" @current-change="treeSelect" @check="checkChange">
        <span class="custom-tree-node" slot-scope="{ node }">
          <span>{{ node.label }}</span>
        </span>
      </el-tree>
    </div>
    <div class="line"></div>
    <div class="form-wrap">
      <PageTitle :title="`审批节点`"></PageTitle>
      <div class="tag-wrap">
        <div class="label">已选机构:</div>
        <el-tag class="tag-item" style="margin:0 10px 4px 0;" v-for="(item, index) in tagList" :key="index">
          {{ item.orgName }}
        </el-tag>
      </div>
      <form-content class="es-common-info-form-content" ref="setformContent" :formTitle="setInfoFormTitle"
        :formData="setInfoFormData" :fromRule="setInfoFormRules" formLabelWidth="100px">
        <template slot="approvalOrgId">
          <org-cascader :value="setInfoFormData.approvalOrgId" @input="changeApprovalOrg" style="width: 100%"
            class="cascader-box" :show-all-levels="false" collapse-tags clearable ref="orgCascader" placeholder="请选择审批机构"
            :orgId="orgId" :filterId="filterId" />
        </template>
      </form-content>
    </div>
  </div>
</template>

<script>
import ApiBaseInfo from "@/apis/baseInfo"
import ApiFilingApply from "@/apis/filingApply"
import orgCascader from "@/components/orgCascader/all.vue";
import PageTitle from '@/components/pageTitle'
export default {
  props: {
  },
  data() {
    return {
      filterId: '',
      setInfoFormTitle: [
        //   {
        //   type: "input",
        //   label: "选择机构",
        //   noLabel: false,
        //   prop: "orgName",
        //   width: "200px",
        //   clearable: true
        // },
        {
          type: "switch",
          label: "是否开启",
          prop: "isOpen",
          activeValue: true,
          inactiveValue: false,
          width: "100%",
          inputW: '60px',
          eventName: 'isOpenChange'
        }, {
          isShowName: 'isOpen',
          isShowVal: true,
          type: "slot",
          label: "审批机构",
          noLabel: false,
          prop: "approvalOrgId",
          width: "100%",
          inputW: '100%',
          className: 'approval-org-wrap',
          clearable: true
        }, {
          isShowName: 'isOpen',
          isShowVal: true,
          multiple: true,
          type: "select",
          label: "审批角色",
          noLabel: false,
          prop: "approvalRoleIdList",
          width: "100%",
          inputW: '100%',
          clearable: true,
          popperAppendToBody: true,
          options: [],
        }],
      setInfoFormRules: {
        isOpen: [
          { required: true, message: '请选择是否开启', trigger: 'blur' },
        ],
        approvalOrgId: [
          { required: true, message: '请选择审批机构', trigger: 'blur' },
        ],
        approvalRoleIdList: [
          { required: true, message: '请选择审批角色', trigger: 'blur' },
        ]
      },
      setInfoFormData: {
        orgName: '',
        isOpen: false,
        approvalOrgId: '',
        approvalRoleIdList: [],
      },
      treeData: [],
      defaultProps: {
        children: "children",
        label: "orgName",
        id: "orgId"
      },
      orgId: this.$store.getters.orgNumId,
      tagList: [],
    };
  },

  created() {
    this.getOrgTree()
    this.getRoleList()

  },

  components: { orgCascader, PageTitle },

  computed: {

  },

  methods: {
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
          this.checkedKeys(v, checked)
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
    changeApprovalOrg(data) {
      this.setInfoFormData.approvalOrgId = data;
    },
    // 新增/编辑-确认
    layerConfirm() {
      // 表单内容校验
      this.$refs.setformContent.formValidate().then(async valid => {
        // 校验成功
        if (valid) {
          console.log('this.infoFormData', this.setInfoFormData)
          if (!this.tagList || this.tagList.length == 0) {
            this.$message.error('请先选择机构!')
            return
          }
          let orgIdList = this.tagList.map(e => {
            return e.orgId
          })
          let reqData = {
            approvalOrgId: this.setInfoFormData.approvalOrgId,
            approvalRoleIdList: this.setInfoFormData.approvalRoleIdList,
            isOpen: this.setInfoFormData.isOpen,
            orgIdList: orgIdList
          }
          console.log('reqData', reqData)
          // 新增
          // if (this.infoType == ADD) {
          // 	let { dishTypeName, sort } = this.infoFormData
          // 	let reqData = { dishTypeName, sort }
          // 	console.log('layerConfirm-add', reqData)
          await ApiBaseInfo.orgApprovalConfigBatchSetting(reqData).then((res) => {
            console.log('orgApprovalConfigBatchSetting', res)
            this.$emit('success')
            this.$message({
              message: '提交成功！',
              type: 'success',
            })
          }).catch((err) => {
            console.log('err', err)
            this.$message.error('提交失败！')
          })
          // 校验失败
        } else {
          this.$message.error('填写不符合规范，请检查后重试！')
        }
      })
    }
  }
}

</script>
<style lang='scss' scoped>
.batch-approval-wrap {
  display: flex;
  align-items: stretch;
  min-height: 500px;

  .line {
    width: 1px;
    background-color: #e5e5e5;
  }

  .tree-wrap {
    flex: 1;
    padding-right: 20px;
    max-width: 50%;
    // height: 100%;
    overflow: auto;

    // border-right: 1px solid #e5e5e5;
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
    padding-bottom: 20px;
    // height: 100%;
    padding-left: 20px;
    max-width: 50%;

    // overflow: auto;
    .tag-wrap {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      margin-bottom: 10px;

      .label {
        width: 80px;
        padding-right: 10px;
        text-align: right;
      }
    }
  }

}
</style>
<style>
.batch-approval-wrap .approval-org-wrap .el-input__inner {
  /* display: flex;
  align-items: center; */
  padding-right: 30px !important;
  width: 180px !important;
}

.batch-approval-wrap .approval-org-wrap .el-cascader {
  margin-top: 0px !important;
}
</style>