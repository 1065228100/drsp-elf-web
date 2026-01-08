<template>
  <div class="filing-manage-wrap main-page contentSetting">
    <!-- 左侧组织树 -->
    <!-- <el-tree @selectOrg="selectOrg" placeholder="机构名称" class="org-tree-wrap"></el-tree> -->
    <div class="table-wrap">
      <PageTitle :title="`全部事项类型(${total})`">
        <!-- v-hasPermission="'createFilingPerson'" -->
        <el-button v-hasPermission="'add'" size="small" type="primary" @click="addEventType">添加事项类型</el-button>
      </PageTitle>
      <!-- <div class="title-con"></div> -->
      <form-content
        class="es-common-search-form-content"
        ref="formContent"
        :formTitle="infoFormTitle"
        :formData="searchInfo"
        @jurisdictionChange="search"
        formLabelWidth="100px"
      >
        <el-button @click="search" size="small" type="primary" class="linear-btn">查询</el-button>
        <el-button size="small" @click="reset">重置</el-button>
      </form-content>
      <!-- <div class="fec" style="padding-bottom:10px;">
        <span style="padding-right: 10px;">包含辖内</span>
        <el-switch v-model="searchInfo.containsJurisdiction" @change="search" />
      </div> -->
      <elf-table
        @rowClick="tapRow"
        align="left"
        :data="tableData"
        :column-rules="tableTitle"
        bold-head
        :loading="tableLoading"
      >
        <!-- 性别 -->
        <!-- <template slot-scope="scope" slot="sex">
          <div>{{ sexFilter(scope.row.sex) }}</div>
        </template> -->
        <!-- 来源 -->
        <!-- <template slot-scope="scope" slot="source">
          <div>{{ sourceFilter(scope.row.source) }}</div>
        </template> -->
        <!-- 状态 -->
        <template slot-scope="scope" slot="status">
          <!-- <div>{{ statusFilter(scope.row.status) }}</div> -->
          <el-switch v-model="scope.row.enableStatus" @change="editStatus(scope.row)" />
        </template>
        <!-- 照片 -->
        <!-- <template slot-scope="scope" slot="files">
          <el-button type="text" @click="showImgs(scope.row)">查看证件</el-button>
        </template> -->
        <template slot-scope="scope" slot="operations">
          <MenuAction
            :scope="scope"
            :menu="menuList"
            @delEventType="delEventType(scope.row)"
            @editEventType="editEventType(scope.row)"
          >
          </MenuAction>
        </template>
        <!-- <template slot-scope="scope" slot="operations">
          <template>
            <MenuAction v-if="scope.row.status === 'READY_APPROVE'" :scope="scope" :menu="menuList(scope.row)"
              @filingApply="filingApply(scope.row)"></MenuAction>
          </template>
        </template> -->
      </elf-table>
      <page
        @pageChange="pageChange"
        @pageSizeChange="pageSizeChange"
        :currentPage="pageInfo.pageNo"
        :pageSize="pageInfo.pageSize"
        :totalSize="total"
        :pageSizes="[10, 20, 30, 40, 50, 100]"
      ></page>
      <!-- <pagination :total="total" :pageNo.sync="pageInfo.pageNo" :pageSize.sync="pageInfo.pageSize" @pageChange="getTableList" /> -->
    </div>
    <!-- 新增事项类型 -->
    <content-layer
      class="es-common-form-layer-content"
      ref="addLayer"
      title="添加事项类型"
      confirmText="确定"
      cancelText="取消"
      @layerConfirm="addLayerConfirm"
      @layerCancel="cancelLayerCancel"
      @close="addLayerClose"
    >
      <add-from ref="addFrom" :step.sync="addStep" @success="addSuccess" @over="addOver"></add-from>
    </content-layer>
    <!-- 新增事项类型 -->

    <!-- 类型信息 -->
    <content-layer
      class="es-common-form-layer-content"
      ref="checkLayer"
      title="类型信息"
      :confirmText="hasPermission('edit') ? confirmText : ''"
      :cancelText="cancelText"
      @layerConfirm="checkLayerConfirm('PASS')"
      @layerCancel="checkLayerCancel"
    >
      <check-from
        @initFormText="initFormText"
        @success="addSuccess"
        :currentApply="currentApply"
        ref="checkFrom"
      ></check-from>
    </content-layer>
    <!-- 类型信息 -->
    <!-- 备案审核 -->
    <!-- <content-layer class="es-common-form-layer-content" ref="checkLayer" title="备案审核" confirmText="通过" cancelText="拒绝"
      @layerConfirm="checkLayerConfirm('PASS')" @layerCancel="checkLayerCancel">
      <check-from :id="currentApply.id" ref="checkFrom"></check-from>
    </content-layer> -->
    <!-- 拒绝原因 -->
    <!-- <content-layer class="es-common-form-layer-content" ref="reasonLayer" title="拒绝原因" confirmText="确定" cancelText="取消"
      @close="reasonLayerClose" @layerConfirm="reasonLayerConfirm" @layerCancel="reasonLayerCancel">
      <form-content ref="reasonFormInfo" :formTitle="reasonFormTitle" :formData="reasonFormData"
        :fromRule="reasonFormRules" formLabelWidth="80px"></form-content>
    </content-layer> -->
    <!-- 图片预览 -->
    <!-- <el-image-viewer v-if="showViewer" :on-close="() => { showViewer = false }" :url-list="showImgList" /> -->
    <!-- 批量备案审核 -->
    <!-- <content-layer class="es-common-form-layer-content" ref="batchCheckLayer" title="批量备案审核" confirmText="通过"
      cancelText="拒绝" @layerConfirm="checkLayerConfirm('PASS', 'batch')" @layerCancel="checkLayerCancel('batch')">
      <p>请先确认以下人员备案资料，再进行审核</p>
      <div style="display: flex;padding-top: 5px;">
        <p style="width: 100px;">当前勾选人员:</p>
        <div class="tagList">
          <el-tag v-for="item in selectList" :key="item.id">{{ item.externalUserName }}</el-tag>
        </div>
      </div>
    </content-layer> -->
  </div>
</template>

<script>
// import OrderMenu from './components/orderMenu'
import ElfTable from '@/components/elfTable/index'
// import Utils from '@/utils'
import Pagination from '@/components/pagination/contentSettingStyle'
import PageTitle from '@/components/pageTitle'
import elTree from '@/components/orgTree'
import addFrom from './add'
import checkFrom from './check'
import { searchTitle, tableTitle } from './formdes.js'
// import ApiFilingApply from '@/apis/filingApply'
import ApiMatter from '@/apis/matter'
// import { sex, filingReviewStatus, filingClientSource } from '@/utils/dataDict.js'
import MenuAction from '@/components/menuAction'

export default {
  data() {
    return {
      addStep: 0,
      list: [],
      total: 0,
      tableLoading: false,
      infoFormTitle: searchTitle,
      currentApply: '', //当前类型名称
      searchInfo: {
        name: '',
        // containsJurisdiction: true,
        // serviceProviderName: '',
        // userName: '',
        // source: '',
        // status: '',
        // orgId: this.$store.getters.orgNumId
      },
      pageInfo: {
        pageNo: 1, // 当前页数
        pageSize: 10, // 每页数量
        total: 0, // 总页数
      },
      tableTitle,
      tableData: [],
      // reasonFormTitle: [{
      //   type: "textarea",
      //   // label: "备注",
      //   noLabel: true,
      //   prop: "memo",
      //   clearable: true,
      //   width: '100%',
      //   rows: 4,
      //   maxlength: 120,
      //   showWordLimit: true,
      //   placeholder: "请输入拒绝原因(必填)"
      // }],
      // reasonFormData: {
      //   memo: ''
      // },
      // reasonFormRules: {
      //   memo: [{ required: true, message: '请输入拒绝原因', trigger: 'blur' }]
      // },
      showViewer: false,
      showImgList: [],
      selectList: [], //多选的列表
      menuList: [
        { label: '类型信息', elIcon: 'edit', eventName: 'editEventType'},
        { label: '删除类型', elIcon: 'delete', eventName: 'delEventType', disabled: !this.hasPermission('delete') },
      ], // 操作菜单
      confirmText: '编辑',
      cancelText: '',
    }
  },

  created() {
    // console.log('$route.meta.permissions', this.$route.meta.permissions)
    this.getTableList()
  },
  // OrderDueTag, OrderProgress, OrderTag, OrderMenu
  components: {
    elTree,
    Pagination,
    ElfTable,
    addFrom,
    checkFrom,
    PageTitle,
    MenuAction,
    // 'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
  },

  computed: {},

  methods: {
    hasPermission(val) {
      if (this.$route.meta && this.$route.meta.permissions) {
        return this.$route.meta.permissions.includes(val)
      } else {
        return false
      }
    },
    // 编辑启用/禁用状态
    async editStatus({ id, enableStatus }) {
      // enableStatus  id
      try {
        await ApiMatter.matterypeSwitch({ id, enableStatus })
        // this.getTableList()
      } catch (err) {
        console.log(err)
        this.$message.error(err.errMsg)
      } finally {
        this.getTableList()
      }
    },
    // 是否禁用选择check
    selectable(row, index) {
      const disabled = row.status === 'READY_APPROVE'
      return disabled
    },
    // 编辑权限开启
    checkLayerConfirm() {
      if (this.confirmText === '编辑') {
        this.$refs.checkFrom.infoFormTitle.forEach((element) => {
          element.disabled = false
        })
        this.confirmText = '确定'
        this.cancelText = '取消'
        return
      }
      this.$refs.checkFrom.layerConfirm()
    },
    // 初始化编辑formtext
    initFormText() {
      this.confirmText = '编辑'
      this.cancelText = ''
    },
    // menuList(row) {
    //   // if (row.status == 'READY_APPROVE') {
    //   //   return [{ label: '备案审核', elIcon: 'user', eventName: 'filingApply', permission: 'filingApply' }]
    //   // } else {
    //   return [{ label: '备案审核', elIcon: 'user', eventName: 'filingApply' }]
    //   // }
    //   // return [{ label: '备案审核', elIcon: 'user', eventName: 'filingApply', permission: 'filingApply' }]
    // },
    // 展示证件
    // showImgs(data) {
    //   let imgUrls = []
    //   // if (data.faceImageUrl) {
    //   //   imgUrls.push(data.faceImageUrl)
    //   // }
    //   // if (data.idPositive) {
    //   //   imgUrls.push(data.idPositive)
    //   // }
    //   // if (data.idReverse) {
    //   //   imgUrls.push(data.idReverse)
    //   // }
    //   if (data.files && data.files.length > 0) {
    //     data.files.forEach(item => {
    //       imgUrls.push(item.fileUrl)
    //     })
    //   }
    //   this.showImgList = imgUrls
    //   this.showViewer = true
    // },
    // reasonLayerOpen() {
    //   this.$refs.reasonLayer.layerToggle()

    // },
    // reasonLayerClose() {
    //   this.$refs.reasonFormInfo.resetFields();
    // },
    // reasonLayerConfirm() {
    //   // this.$refs.reasonLayer.layerToggle()
    //   this.$refs.reasonFormInfo.formValidate().then(valid => {
    //     // 校验成功
    //     if (valid) {
    //       this.checkLayerConfirm('REJECT')
    //     } else {
    //       this.$message.error('填写不符合规范，请检查后重试！')
    //     }
    //   })
    // },
    // reasonLayerCancel() {
    //   this.$refs.reasonLayer.layerToggle()
    // },
    // 备案审核
    // async checkLayerConfirm(status, isBatch) {
    //   // this.$refs.checkLayer.layerToggle()
    //   try {
    //     if (this.reasonFormData.isBatch) isBatch = true
    //     const DOM = isBatch ? this.$refs.batchCheckLayer : this.$refs.checkLayer
    //     const externalUserIds = this.selectList.map(v => v.id)
    //     let reqData = { status }
    //     if (status == 'REJECT') reqData.memo = this.reasonFormData.memo
    //     if (isBatch) {
    //       reqData.externalUserIds = externalUserIds
    //       await ApiFilingApply.batchExternalUserOperation(reqData)
    //     } else {
    //       reqData.externalUserId = this.currentApply.id
    //       await ApiFilingApply.externalUserOperation(reqData)
    //     }
    //     this.$message.success('备案审核提交成功！')
    //     DOM.layerToggle()
    //     this.getTableList()
    //     if (status == 'REJECT') {
    //       this.$refs.reasonLayer.layerToggle()
    //     }
    //     this.reasonFormData.memo = ''
    //     this.reasonFormData.isBatch = null
    //   } catch (err) {
    //     err.errMsg && this.$message.error(err.errMsg)
    //   }
    // },
    checkLayerCancel() {
      this.$refs.checkLayer.layerToggle()
      // this.reasonFormData.memo = ''
      // this.reasonFormData.isBatch = isBatch ? true : false
      // this.$refs.checkFrom.reasonLayerOpen()
      // this.$refs.checkLayer.layerToggle()
    },
    // 提交表单
    addLayerConfirm() {
      this.$refs.addFrom.layerConfirm2()

      // if (this.addStep == 0) {
      //   this.$refs.addFrom.layerConfirm1()
      // } else {
      //   this.$refs.addFrom.layerConfirm2()
      // }
    },
    addLayerClose() {
      // this.addStep = 0
      console.log('addclose')
    },
    addOver() {
      this.addStep = 0
      this.getTableList()
      this.$refs.addLayer.layerToggle()
    },
    addSuccess(Layer) {
      this.getTableList()
      this.$refs[Layer].layerToggle()
    },

    cancelLayerCancel() {
      this.$refs.addLayer.layerToggle()
      console.log('取消弹窗')
      // if (this.addStep == 0) {
      // } else {
      //   this.addStep--
      // }
    },
    // 备案审核
    // filingApply(data) {
    //   this.currentApply = data
    //   this.$refs.checkLayer.layerToggle()
    // },
    // 编辑事件类型
    editEventType(data) {
      this.currentApply = JSON.parse(JSON.stringify(data))
      this.$refs.checkLayer.layerToggle()
    },
    // 删除事件
    delEventType({ enableStatus, id }) {
      // if (enableStatus) {
      //   return this.$msgbox({
      //     title: '提示',
      //     message: '该事项类型已被使用，当前不支持此操作！',
      //     confirmButtonText: '确定',
      //     showCancelButton: true,
      //     cancelButtonText: '取消',
      //     type: 'warning',
      //   })
      //     .then(() => {})
      //     .catch((err) => {
      //       err.errMsg && this.$message.error(err.errMsg)
      //     })
      // }
      this.$msgbox({
        title: '提示',
        message: '确定删除该事项类型？',
        confirmButtonText: '确定',
        showCancelButton: true,
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        this.tableLoading = true
        ApiMatter.matterTypeDelete({ matterTypeId: id })
          .then(() => {
            this.$message.success('删除成功')
            this.getTableList()
          })
          .catch((err) => {
            this.tableLoading = false
            this.$msgbox({
              title: '提示',
              message: err.errMsg,
              confirmButtonText: '确定',
              showCancelButton: true,
              cancelButtonText: '取消',
              type: 'warning',
            })
              .then(() => {})
              .catch((err) => {})
          })
      })
      // .catch(() => {})
    },
    // 是否辖内切换
    jurisdictionChange(data) {},
    // 添加事项类型
    addEventType() {
      this.$refs.addLayer.layerToggle()
    },
    // 批量审核
    batchReview() {
      if (this.selectList.length) {
        this.$refs.batchCheckLayer.layerToggle()
      }
    },
    // 重置参数
    reset() {
      this.pageInfo.pageNo = 1
      //   this.searchInfo.serviceProviderName = ''
      this.searchInfo.name = ''
      //  this.searchInfo.userName = ''
      //   this.searchInfo.source = ''
      //  this.searchInfo.status = ''
      this.getTableList()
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
      // await ApiFilingApply.externalUserPage(reqData)
      await ApiMatter.matterTypePage(reqData)
        .then((res) => {
          console.log(res)
          this.tableLoading = false
          this.tableData = res.result || []
          this.total = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapRow(row) {
      // this.$perHistory.push({
      //   key: this.$pathKeys.ProjectOrderDetail,
      //   query: { orderNo: row.orderNo }
      // })
    },
    // selectOrg(orgInfo) {
    //   this.pageInfo.pageNo = 1
    //   this.searchInfo.orgId = orgInfo.orgId
    //   this.getTableList()
    // },
    // 表单项format函数定义，用于转化详情接口返回值—>中文
    fomrFormat() {
      // 性别
      // this.$formDesDyn(this.tableTitle, 'sex', sex);
      // console.log('fomrFormat', this.tableTitle)
    },
    selectionChange(e) {
      this.selectList = e
    },
    // sexFilter(data) {
    //   if (this.$isEmpty(data)) {
    //     return '--'
    //   }
    //   let target = sex.find((item) => {
    //     return item.data == data
    //   })
    //   return target ? target.label : '--'
    // },
    // sourceFilter(data) {
    //   if (this.$isEmpty(data)) {
    //     return '--'
    //   }
    //   let target = filingClientSource.find((item) => {
    //     return item.data == data
    //   })
    //   return target ? target.label : '--'
    // },
    // statusFilter(data) {
    //   if (this.$isEmpty(data)) {
    //     return '--'
    //   }
    //   let target = filingReviewStatus.find((item) => {
    //     return item.data == data
    //   })
    //   return target ? target.label : '--'
    // },
  },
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

  // .org-tree-wrap {
  // flex: 1;
  // width: 257px;
  // min-width: 300px;
  //   margin-right: 10px;
  // }

  .table-wrap {
    flex: 1;
    min-width: 0px;
    // width: calc(100% - 257px);
  }
}
</style>
<style lang="scss">
.el-icon-close:before {
  font-size: 17px;
}

.el-image-viewer__close {
  font-size: 17px;
}

.filing-manage-wrap .orgtree-close .orgtree-collapse {
  right: 0 !important;
}

.filing-manage-wrap .contains-jurisdiction .el-form-item__label {
  color: rgb(51, 51, 51);
  margin-right: 10px;
  font-family: PingFangSC-Medium !important;
}

.tagList {
  display: flex;
  flex-wrap: wrap;
  flex: 1;

  .el-tag {
    margin-right: 5px;
    margin-bottom: 5px;
  }
}
</style>
