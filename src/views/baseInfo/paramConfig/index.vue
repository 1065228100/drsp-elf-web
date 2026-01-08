<template>
  <div class="filing-manage-wrap main-page contentSetting">
    <!-- 左侧组织树 -->
    <el-tree @selectOrg="selectOrg" class="org-tree-wrap"></el-tree>
    <div class="table-wrap">
      <PageTitle :title="`全部审批节点(${total})`">
        <el-button size="small" type="primary" v-hasPermission="'batchSettingApprovalNode'" @click="addFilingPerson"
          >批量设置审批节点</el-button
        >
      </PageTitle>
      <!-- <div class="title-con">
        <el-button size="small" type="primary" @click="addFilingPerson">批量设置审批节点</el-button>
      </div>-->
      <!-- <form-content
        class="es-common-search-form-content"
        ref="formContent"
        :formTitle="infoFormTitle"
        :formData="searchInfo"
        @jurisdictionChange="jurisdictionChange"
        formLabelWidth="80px"
      >
        <el-button @click="search" size="small" type="primary" class="linear-btn">查询</el-button>
        <el-button size="small" @click="reset">重置</el-button>
      </form-content> -->
      <div class="fec" style="padding-bottom: 10px; margin-top: 10px">
        <span style="padding-right: 10px">包含辖内</span>
        <el-switch v-model="searchInfo.containsJurisdiction" @change="jurisdictionChange" />
      </div>
      <elf-table
        @rowClick="tapRow"
        align="left"
        :data="tableData"
        :column-rules="tableTitle"
        bold-head
        :loading="tableLoading"
      >
        <!-- :settingHeader="true" -->
        <!-- <template slot-scope="scope" slot="aaa" settingHeader> -->
        <template slot-scope="scope" slot="status">
          <div class="status">{{ statusStr(scope.row.status) }}</div>
        </template>
        <template slot-scope="scope" slot="operations">
          <template>
            <MenuAction :scope="scope" :menu="menuList" @filingApply="filingApply(scope.row)"></MenuAction>
            <!-- <el-button type="text" @click="filingApply(scope.row)">审批设置</el-button> -->
          </template>
        </template>
        <template slot-scope="scope" slot="approvalRoleNameList">
          <template>
            <div v-if="!scope.row.status || scope.row.length == 0">--</div>
            <el-tag
              style="margin-bottom: 4px"
              v-else
              v-for="(item, index) in scope.row.approvalRoleNameList"
              :key="index"
              >{{ item }}</el-tag
            >
          </template>
        </template>

        <!-- <template slot="chargeUserInfo" slot-scope="scope">
          <div class="avatar-user">
            <el-image
              fit="cover"
              style="width: 36px;height: 36px; border-radius: 50%;"
              v-if="scope.cell"
              :src="scope.cell.avatar || DefaultAvatar"
            />
            <span class="avatar-name" v-if="scope.cell">{{ scope.cell.name }}</span>
          </div>
        </template>
        <template slot-scope="scope" slot="status">
          <order-tag :order-status="ProjectOrderStatus[scope.cell]" size="small" />
        </template>
        <template slot-scope="scope" slot="process">
          <order-progress :percentage="percentageValue(scope.row.progress, totalProgress)" />
        </template>
        <template slot="outsourcer" slot-scope="scope">
          <el-button v-if="scope.cell" type="text">{{ scope.cell.name }}</el-button>
        </template>
        <template slot="overdue" slot-scope="scope">
          <order-due-tag :overdue-days="scope.cell.overdueDays" :overdue-status="scope.cell.overdueStatus" />
        </template>-->
      </elf-table>
      <!-- <pagination :total="total" :pageNo.sync="pageInfo.pageNo" :pageSize.sync="pageInfo.pageSize" @pageChange="getTableList" /> -->
      <page
        @pageChange="pageChange"
        @pageSizeChange="pageSizeChange"
        :currentPage="pageInfo.pageNo"
        :pageSize="pageInfo.pageSize"
        :totalSize="total"
        :pageSizes="[10, 20, 30, 40, 50, 100]"
      ></page>
    </div>
    <!-- 批量设置审批节点 -->
    <content-layer
      class="es-common-form-layer-content"
      ref="addLayer"
      title="批量设置审批节点"
      confirmText="确定"
      cancelText="取消"
      @layerConfirm="addLayerConfirm"
      @layerCancel="cancelLayerCancel"
    >
      <batchApproval ref="batchApproval" @success="batchApprovalSuccess"></batchApproval>
    </content-layer>
    <!-- 审批设置 -->
    <content-layer
      class="es-common-form-layer-content"
      ref="checkLayer"
      title="设置审批节点"
      confirmText="确定"
      cancelText="取消"
      @layerConfirm="setLayerConfirm"
      @layerCancel="setLayerCancel"
    >
      <form-content
        class="es-common-info-form-content"
        ref="setformContent"
        :formTitle="setInfoFormTitle"
        :formData="setInfoFormData"
        :fromRule="setInfoFormRules"
        formLabelWidth="90px"
      >
        <template slot="approvalOrgId">
          <org-cascader
            style="width: 100%"
            :value="setInfoFormData.approvalOrgId"
            @input="changeApprovalOrg"
            class="cascader-box"
            :show-all-levels="false"
            collapse-tags
            clearable
            ref="orgCascader"
            placeholder="请选择审批机构"
            :orgId="myOrgId"
            :filterId="filterId"
          />
        </template>
      </form-content>
    </content-layer>
    <!-- 批量审批 -->
    <!-- <content-layer
      class="layer"
      ref="reasonLayer"
      title="批量设置审批节点"
      confirmText="确定"
      cancelText="取消"
      @layerConfirm="reasonLayerConfirm"
      @layerCancel="reasonLayerCancel"
    >
    </content-layer>-->
  </div>
</template>

<script>
// import OrderMenu from './components/orderMenu'
import ElfTable from '@/components/elfTable/index'
import Utils from '@/utils'
import Pagination from '@/components/pagination/contentSettingStyle'
// import ApiOrder from '@/apis/order'
// import ApiProject from '@/apis/project'
// import OrderTag from './components/orderTag'
// import OrderProgress from './components/orderProgress'
// import OrderDueTag from './components/orderDueTag'
// import DefaultAvatar from './../../assets/imgs/avatar.png'
import elTree from '@/components/orgTree'
// import addFrom from "./add";
// import checkFrom from "./check";
import { searchTitle, tableTitle } from './formdes.js'
import ApiBaseInfo from '@/apis/baseInfo'
import orgCascader from '@/components/orgCascader/all.vue'
import batchApproval from './batchApproval'
import PageTitle from '@/components/pageTitle'
import MenuAction from '@/components/menuAction'

export default {
  data() {
    return {
      myOrgId: this.$store.getters.orgNumId,
      filterId: '',
      list: [],
      total: 0,
      tableLoading: false,
      infoFormTitle: searchTitle,
      currentApply: '', //当前正在审核的内容
      menuList: [{ label: '审批设置', elIcon: 'user', eventName: 'filingApply', permission: 'settingApprovalNode' }],
      searchInfo: {
        containsJurisdiction: true,
        // serviceProviderName: '',
        // userName: '',
        // source: '',
        // status: '',
        parentOrgId: this.$store.getters.orgNumId
      },
      pageInfo: {
        pageNo: 1, // 当前页数
        pageSize: 10, // 每页数量
        total: 0 // 总页数
      },
      tableTitle,
      tableData: [],
      setInfoFormTitle: [
        {
          type: 'input',
          label: '选择机构',
          noLabel: false,
          disabled: true,
          prop: 'orgName',
          width: '100%',
          inputW: '100%',
          clearable: true
        },
        {
          type: 'switch',
          label: '是否开启',
          prop: 'isOpen',
          width: '100%',
          inputW: '60px',
          activeValue: true,
          inactiveValue: false,
          eventName: 'isOpenChange'
        },
        {
          isShowName: 'isOpen',
          isShowVal: true,
          type: 'slot',
          label: '审批机构',
          noLabel: false,
          prop: 'approvalOrgId',
          width: '100%',
          inputW: '100%',
          className: 'approval-org-wrap',
          clearable: true
        },
        {
          isShowName: 'isOpen',
          isShowVal: true,
          multiple: true,
          type: 'select',
          label: '审批角色',
          noLabel: false,
          prop: 'approvalRoleIdList',
          width: '100%',
          inputW: '100%',
          clearable: true,
          popperAppendToBody: true,
          options: []
        }
      ],
      setInfoFormRules: {
        isOpen: [{ required: true, message: '请选择是否开启', trigger: 'blur' }],
        approvalOrgId: [{ required: true, message: '请选择审批机构', trigger: 'blur' }],
        approvalRoleIdList: [{ required: true, message: '请选择审批角色', trigger: 'blur' }]
      },
      setInfoFormData: {
        orgName: '',
        isOpen: false,
        approvalOrgId: '',
        approvalRoleIdList: []
      }
    }
  },

  created() {},
  // OrderDueTag, OrderProgress, OrderTag, OrderMenu
  components: { elTree, Pagination, ElfTable, orgCascader, batchApproval, PageTitle, MenuAction },

  computed: {},

  methods: {
    // reasonLayerOpen() {
    //   this.$refs.reasonLayer.layerToggle()

    // },
    changeApprovalOrg(data) {
      this.setInfoFormData.approvalOrgId = data
    },
    // 修改状态
    changeUseStatus(data) {
      ApiBaseInfo.orgApprovalConfigPage({ id: data.id, useStatus: data.useStatus }).then((res) => {
        if (res.code == '0') {
          setTimeout(() => {
            this.getTableList() // 获取物模型-表格
          }, 300)
          this.$message({
            message: '修改使用状态成功！',
            type: 'success'
          })
        }
      })
    },
    reasonLayerConfirm() {
      console.log('reasonLayerConfirm')
      // this.$refs.reasonLayer.layerToggle()
      this.$refs.reasonFormInfo.formValidate().then((valid) => {
        console.log('reasonLayerConfirm1', valid)
        // 校验成功
        if (valid) {
          this.setLayerConfirm('REJECT')
        } else {
          this.$message.error('填写不符合规范，请检查后重试！')
        }
      })
    },
    reasonLayerCancel() {
      this.$refs.reasonLayer.layerToggle()
    },
    // 审核设置
    async setLayerConfirm() {
      // this.$refs.checkLayer.layerToggle()
      let reqData = {
        approvalOrgId: this.setInfoFormData.approvalOrgId,
        approvalRoleIdList: this.setInfoFormData.approvalRoleIdList,
        isOpen: this.setInfoFormData.isOpen,
        orgId: this.currentApply.orgId
      }
      console.log('setLayerConfirm', this.setInfoFormData, reqData)
      await ApiBaseInfo.orgApprovalConfigSetting(reqData)
        .then((res) => {
          this.$message.success('审批设置提交成功！')
          this.$refs.checkLayer.layerToggle()
          this.getTableList()
          // } else {
          //   this.$message.error(res.msg)
          // }
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    setLayerCancel() {
      this.$refs.checkLayer.layerToggle()
      // this.$refs.checkFrom.reasonLayerOpen()
      // this.$refs.checkLayer.layerToggle()
    },
    addLayerConfirm() {
      // console.log('this.$refs.addFrom', this.$refs.addFrom)
      this.$refs.batchApproval.layerConfirm()
    },
    cancelLayerCancel() {
      this.$refs.addLayer.layerToggle()
    },
    // 审核设置
    filingApply(data) {
      console.log('filingApply', data)
      this.currentApply = data
      this.setInfoFormData.orgName = data.orgName
      this.getRoleList()
      this.getDetail(this.currentApply.orgId)
      this.$refs.checkLayer.layerToggle()
    },
    // 是否辖内切换
    jurisdictionChange(data) {
      this.pageInfo.pageNo = 1
      this.getTableList()
    },
    // 批量设置审批节点
    addFilingPerson() {
      this.$refs.addLayer.layerToggle()
    },
    // 重置参数
    reset() {
      this.pageInfo.pageNo = 1
      this.getTableList()
      // this.searchInfo.serviceProviderName = '';
      // this.searchInfo.userName = '';
      // this.searchInfo.source = '';
      // this.searchInfo.status = '';
      // this.searchInfo.containsJurisdiction = true;
    },
    // 搜索列表
    search() {
      this.pageInfo.pageNo = 1
      this.getTableList()
    },
    // 分页——当前页数变换
    pageChange(page) {
      this.pageInfo.pageNo = page
      this.getTableList()
    },
    pageSizeChange(page) {
      this.pageInfo.pageNo = 1
      this.pageInfo.pageSize = page
      this.getTableList()
    },
    async getTableList() {
      this.tableLoading = true
      // this.btnLoading = true
      let reqData = Object.assign({}, this.pageInfo, this.searchInfo)
      console.log('reqData', reqData, this.searchInfo)
      await ApiBaseInfo.orgApprovalConfigPage(reqData)
        .then((res) => {
          console.log('res', res)
          this.tableLoading = false
          // res.result.forEach(item => {
          //   item.orderDesc = item.orderDesc.replace(/\n/g, "<br>");
          // })
          this.tableData = res.result || []
          this.total = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    // 获取角色列表
    async getRoleList() {
      // this.btnLoading = true
      // let reqData = Object.assign({}, this.pageInfo, this.searchInfo)
      // console.log('reqData', reqData, this.searchInfo)
      await ApiBaseInfo.roleList()
        .then((res) => {
          // res.result.forEach(item => {
          //   item.orderDesc = item.orderDesc.replace(/\n/g, "<br>");
          // })
          let roleList = res || []
          roleList = roleList.map((e) => {
            return {
              label: e.roleName,
              data: e.roleId
            }
          })
          console.log('roleList', roleList)
          this.$formDesDyn(this.setInfoFormTitle, 'approvalRoleIdList', roleList)
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapRow(row) {
      // this.$perHistory.push({
      //   key: this.$pathKeys.ProjectOrderDetail,
      //   query: { orderNo: row.orderNo }
      // })
    },
    selectOrg(orgInfo) {
      this.pageInfo.pageNo = 1
      this.searchInfo.parentOrgId = orgInfo.orgId
      this.getTableList()
    },
    // 批量设置成功
    batchApprovalSuccess() {
      this.$refs.addLayer.layerToggle()
      this.getTableList()
    },
    // 获取列表
    // async getTableList() {
    // this.tableLoading = true
    // const { alarmTime, dealTime, closeTime } = this.searchInfo
    // const params = {
    //   ...this.searchInfo,
    //   orgId: this.searchInfo.orgId || this.userInfo.orgId,
    //   alarmBeginTime: (alarmTime && alarmTime[0]) || '',
    //   alarmEndTime: (alarmTime && alarmTime[1]) || '',
    //   dealStatus: this.$isEmpty(this.searchInfo.dealStatus) ? null : this.searchInfo.dealStatus,
    //   dealBeginTime: (dealTime && dealTime[0]) || '',
    //   dealEndTime: (dealTime && dealTime[1]) || '',
    //   deviceCloseBeginTime: (closeTime && closeTime[0]) || '',
    //   deviceCloseEndTime: (closeTime && closeTime[0]) || '',
    // }
    // this.$eventBus.$emit('updateElectricPellNum', 'normal')
    // const res = await this.$httpServer.getElectricAlarmRecordPage(params)
    // if (res.code == '0') {
    //   this.searchInfo.total = Number(res.data.total)
    //   const tableData = res.data.result || []
    //   this.tableData = tableData
    // }
    // this.tableLoading = false
    // },
    // 获取详情
    getDetail(id) {
      console.log('getDetail', id)
      ApiBaseInfo.orgApprovalConfigInfoWithId({ orgId: id })
        .then((res) => {
          console.log('orgApprovalConfigInfoWithId', res)
          this.setInfoFormData.approvalOrgId = res.approvalOrgId
          this.setInfoFormData.approvalRoleIdList = res.approvalRoleIdList
          this.setInfoFormData.orgId = res.orgId
          this.setInfoFormData.isOpen = Boolean(res.status)
        })
        .catch((err) => {
          console.log('err', err)
          this.$message.error('获取详情失败！')
        })
    },
    selectionChange() {},
    // 表单项format函数定义，用于转化详情接口返回值—>中文
    fomrFormat() {
      // 设备种类
      // this.$formDesDyn(this.setInfoFormTitle, 'approvalRoleIdList', deviceCategory);
    },
    statusStr(data) {
      if (this.$isEmpty(data)) {
        return '--'
      } else {
        if (data == 0) {
          return '禁用'
        } else {
          return '启用'
        }
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.filing-manage-wrap {
  display: flex;
  align-items: flex-start;

  .form-content {
    .el-form-item {
      margin-bottom: 10px;
    }
  }

  .btn-box {
    display: flex;
    align-items: center;
  }

  .org-tree-wrap {
    // flex: 1;
    // width: 257px;
    // min-width: 300px;
    margin-right: 10px;
  }

  .table-wrap {
    flex: 1;
    min-width: 0px;
    width: calc(100% - 257px);
  }

  ::v-deep .cascader-box .el-cascader {
    width: 100%;
  }
}
</style>
<style lang="scss">
.filing-manage-wrap .orgtree-close .orgtree-collapse {
  right: 0 !important;
}

.filing-manage-wrap .approval-org-wrap {
  display: flex;
  align-items: center;
}

.filing-manage-wrap .approval-org-wrap .el-form-item__content {
  margin-left: 0px !important;
  // width: 100% !important;
}

// .filing-manage-wrap .approval-org-wrap .el-form-item__content .el-cascader {

// }
</style>
