<template>
  <div class="orgtree" :class="{ 'orgtree-close': isCollapse }">
    <div class="orgtree-action fc" v-if="!isCollapse">
      <el-input :placeholder="placeholder || '机构名称/网点'" v-model="filterText" suffix-icon="el-icon-search" clearable
        maxlength="20" />
      <!-- <img v-if="from === 'ORGMANAGE'" @click="dialogVisible = true" class="orgtree-action-add"
      src="@/assets/imgs/org/orgAdd_icon.png" alt="">-->
    </div>
    <div class="tree" v-show="!isCollapse && isLoad">
      <el-tree ref="tree" node-key="orgId" current-node-key="orgId" :data="treeData" :highlight-current="true"
        :props="defaultProps" :filter-node-method="filterNode" :expand-on-click-node="false"
        :default-expanded-keys="orgId ? [orgId] : null" @current-change="treeSelect">
        <div class="custom-tree-node fc" slot-scope="{ node,data}">
          <!-- <img v-if="data.parentOrgId == 0" class="orgIcon" src="@/assets/imgs/org/orgIcon1.png" alt="" srcset="">
          <img v-else class="orgIcon" src="@/assets/imgs/org/orgIcon2.png" alt="" srcset="">
          <span>{{ node.label }}</span>-->
          <el-tooltip v-if="node.label.length > getFontLength(node.level)" class="item" effect="dark"
            :content="node.label" placement="right">
            <div class="fc">
              <img v-if="data.parentOrgId == 0" class="orgIcon" src="@/assets/imgs/org/orgIcon1.png" alt srcset>
              <img v-else class="orgIcon" src="@/assets/imgs/org/orgIcon2.png" alt srcset>
              <span class="item-label row-1" :style="`max-width: ${200 - node.level * 20}px;`">{{ node.label }}</span>
            </div>
          </el-tooltip>
          <div class="fc" v-else>
            <img v-if="data.parentOrgId == 0" class="orgIcon" src="@/assets/imgs/org/orgIcon1.png" alt srcset>
            <img v-else class="orgIcon" src="@/assets/imgs/org/orgIcon2.png" alt srcset>
            <span class="item-label row-1">{{ node.label }}</span>
          </div>
        </div>
        <!-- <template #default="{ node, data }">
          <img class="orgIcon" src="@/assets/imgs/orgIcon1.png" alt="" srcset="">
          123
        </template>-->
      </el-tree>
      <!-- <el-tree :data="oreTree" :props="defaultProps" @node-click="handleNodeClick"></el-tree> -->
    </div>
    <div class="tree-load fcc" v-if="!isLoad">
      <i class="el-icon-loading"></i>
    </div>

    <div class="orgtree-collapse fcc" :class="{ 'orgtree-collapse-active': isCollapse }" @click="onClickCollapse">
      <img class="collapse-icon" src="@/assets/imgs/org/orgCollapse_icon.png" alt>
    </div>

    <!-- 转交管理员弹窗 -->
    <!-- <el-dialog title="添加机构" :visible.sync="dialogVisible" width="560px" :before-close="() => beforeClose()">
      <form-content class="search-box-wrap" ref="ruleForm" type="search" :formTitle="orgTreeFormTitle"
        :formData="formData" :fromRule="orgTreeFormRules" formLabelWidth="90px">
        <template slot="areaCodeList">
          <AreaSelection v-model="formData.areaCodeList"></AreaSelection>
        </template>
      </form-content>
      <span slot="footer" class="dialog-footer">
        <el-button @click="beforeClose()">取 消</el-button>
        <el-button type="primary" :loading="loading" @click="addSubmit()">确 定</el-button>
      </span>
    </el-dialog>-->
  </div>
</template>

<script>
// import AreaSelection from "../areaSelection"
// import { orgTreeFormTitle, orgTreeFormRules } from "./formdes"
import ApiFilingApply from '@/apis/filingApply'
import { mapMutations, mapState } from 'vuex'
// import { getDictionaryValueList } from "@/utils"

export default {
  name: 'Orgtree',
  props: {
    placeholder: {
      type: String,
      default: '机构名称/网点'
    },
    from: {
      type: String,
      default: 'Default' //ORGMANAGE
    }
  },
  // components: { AreaSelection },
  data() {
    return {
      filterText: '',
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'orgName'
      },
      loading: false,
      // dialogVisible: false,
      // formData: {
      //   orgName: '',
      //   orgCode: '',
      //   orgType: '',
      //   areaCodeList: [],
      //   address: '',
      //   director: '',
      //   contactTel: '',
      // },
      // orgTreeFormTitle: orgTreeFormTitle,
      // orgTreeFormRules,
      orgId: null,
      isLoad: false,
      isCollapse: false,
      disabled: false
    }
  },
  computed: {
    ...mapState({
      userInfo: (state) => state.user.userInfo
    })
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val)
    }
  },
  mounted() {
    this.getOrgAllChildrenTree()
    // this.getDictionaryValueList()
  },
  methods: {
    getFontLength(length) {
      return 14 - length
    },
    // 树节点模糊搜索
    filterNode(value, data) {
      if (!value) {
        return true
      }
      return data.orgName.indexOf(value) !== -1
    },
    handleNodeClick(data) { },
    async getOrgAllChildrenTree(isRefrsh) {
      try {
        this.orgId = this.$store.getters.orgNumId; // 'value'
        const params = { parentOrgId: this.orgId }
        // console.log('getOrgAllChildrenTree-params', params, this.orgId)
        const res = await ApiFilingApply.orgAlltree(params)
        // const res = await this.$httpServer.orgAllChildrenTree(params)

        // if (res.code == 0) {
        this.treeData = res ? [res] : []
        console.log('getOrgAllChildrenTree-res', this.treeData, res)
        if (!isRefrsh) {
          this.orgId = this.treeData[0].orgId
          this.$emit('selectOrg', this.treeData[0])
        }
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(this.orgId)
        })
        // }
        this.isLoad = true
      } catch (error) {
        console.log(error)
        this.isLoad = true
      }
    },
    //获取机构类型
    // async getDictionaryValueList() {
    //   const list = await getDictionaryValueList(this, 'jg_lx')
    //   // this.orgTreeFormTitle[2].options = list
    // },
    // 组织机构切换
    treeSelect(data) {
      this.$emit('selectOrg', data)
      this.orgId = data.orgId
    },

    onClickCollapse() {
      this.isCollapse = !this.isCollapse
      this.$emit('onCollapse', this.isCollapse)
    }
    // addSubmit() {
    //   this.$refs.ruleForm.formValidate().then(async valid => {
    //     if (!valid) return false
    //     try {
    //       this.loading = true
    //       const params = {
    //         ...this.formData,
    //         parentOrgId: this.orgId,
    //         province: {
    //           areaId: this.splitArea(0, 1),
    //           areaName: this.splitArea(0, 0),
    //         },
    //         city: {
    //           areaId: this.splitArea(1, 1),
    //           areaName: this.splitArea(1, 0),
    //         },
    //         county: {
    //           areaId: this.splitArea(2, 1),
    //           areaName: this.splitArea(2, 0),
    //         }
    //       }
    //       delete params.areaCodeList
    //       const res = await this.$httpServer.orgCreate(params)
    //       if (res.code == 0) {
    //         this.loading = false
    //         // this.dialogVisible = false
    //         this.$message.success('添加成功')
    //         this.getOrgAllChildrenTree()
    //         // this.beforeClose()
    //       }
    //       this.loading = false
    //     } catch (error) {
    //       this.loading = false
    //     }
    //   })
    // },
    // splitArea(cityType, nameType) {
    //   return this.formData.areaCodeList[cityType].split('/')[nameType]
    // },
    //统一关闭清除
    // beforeClose() {
    //   this.formData = {
    //     areaCodeList: []
    //   }
    //   // this.dialogVisible = false
    //   this.$refs.ruleForm && this.$refs.ruleForm.$refs.infoForm.clearValidate()
    // },
  }
}
</script>
<style lang='scss' scoped>
.orgtree {
  background-color: #fff;
  width: 257px;
  box-sizing: border-box;
  padding: 0 0 16px;
  border-right: 1px solid #eceef5;
  position: relative;
  transition: all 0.3s;

  .orgtree-action {
    padding: 0 16px;

    /deep/ .el-input .el-input__inner {
      height: 32px;
      line-height: 32px;
      background: #ffffff;
      border-radius: 4px;
      border: 1px solid #e5e6e8;
    }

    /deep/ .el-input__suffix {
      top: -4px;
    }

    .orgtree-action-add {
      margin-left: 8px;
      width: 32px;
      cursor: pointer;
    }
  }

  .tree {
    padding: 16px 16px 0;
    height: calc(100vh - 200px);
    overflow-y: auto;

    &::-webkit-scrollbar {
      width: 0 !important;
      /* 水平滚动条宽度为0 */
      height: 0 !important;
      background-color: transparent;
    }
  }

  .tree-load {
    width: 100%;
    height: 200px;

    .el-icon-loading {
      font-size: 30px;
      color: #cccdce;
    }
  }

  .orgtree-collapse {
    width: 24px;
    height: 24px;
    background: #ffffff;
    border-radius: 100px 0px 0px 100px;
    border: 1px solid #dfe0e4;
    position: absolute;
    top: 120px;
    right: 0;
    z-index: 99;
    cursor: pointer;
    transition: all 0.3s;

    img {
      width: 16px;
    }
  }

  .orgtree-collapse-active {
    right: -23px;
    border-radius: 0 100px 100px 0px;

    img {
      transform: rotate(180deg);
    }
  }
}

.orgtree-close {
  width: 0;
  padding: 0;
  border: none;
}

/deep/ .el-tree {
  background-color: #fff;
  height: 100%;

  .el-tree-node__content {
    height: 40px;
    border-radius: 4px;
  }
}

/deep/ .el-tree--highlight-current .el-tree-node.is-current>.el-tree-node__content {
  background-color: #F0F7FF;
  color: #317DFF;
  font-size: 14px;
  font-family: PingFangSC-Medium;
  border-radius: 4px;

  .item-label {
    color: #317dff;
  }
}

.orgIcon {
  width: 16px;
  margin-right: 4px;
}

.item-label {
  color: rgba(0, 0, 0, 0.85);
}

.el-tree--highlight-current .el-tree-node.is-current>.el-tree-node__content .item-label {
  color: #317dff;
}
</style>
