<template>
  <div class='InspectionTemplateContent'>
    <backToLastPage ref="backToLastPage" title="巡检内容" :lastPageUrl="lastPageUrl" />
    <div class="app-container main-page">
      <PageTitle title="模板管理" style="padding-top: 16px;">
        <el-button type="primary" @click="$refs.addGroupDialog.show = true">添加分组</el-button>
        <el-button :disabled="!groupIndex" type="primary" @click="addSub()">添加分项</el-button>
        <el-button :disabled="!subIndex" type="primary" @click="addContent()">添加内容</el-button>
      </PageTitle>

      <div class="table">
        <div class="table-head">
          <div class="head-item">巡检内容分组</div>
          <div class="head-item">巡检内容分项</div>
          <div class="head-item">巡检内容描述</div>
        </div>
        <div class="table-content">
          <div class="content-list" v-loading="groupLoading">
            <template v-if="hasGroup === 'HAS'">
              <div class="list-item fbc" :class="{ 'list-item-active': item.id == groupIndex }"
                v-for="(item, index) in groupList" :key="item.id" @click="changeGroup(item)">
                <p class="list-item-label ">{{ item.name }}</p>
                <div class="list-item-action fcc" @click.stop>
                  <MenuAction :menu="menuList(1)" @edit="$refs.editGroupDialog.init(item)"
                    @delete="deleteGroup(item, index)">
                  </MenuAction>
                </div>
              </div>
            </template>
            <el-empty v-if="hasGroup === 'NOT'" description="暂无巡检内容分组"></el-empty>
          </div>
          <div class="content-list" v-loading="subLoading">
            <template v-if="hasSub === 'HAS'">
              <div class="list-item fbc" :class="{ 'list-item-active': item.id == subIndex }"
                v-for="(item, index) in subList" :key="item.id" @click="changeSub(item)">
                <p class="list-item-label">{{ item.name }}</p>
                <div class="list-item-action fcc" @click.stop>
                  <MenuAction :menu="menuList(2)" @edit="editSub(item)" @delete="deleteSub(item, index)">
                  </MenuAction>
                </div>
              </div>
            </template>
            <el-empty v-if="hasSub === 'NOT'" description="暂无巡检内容分项"></el-empty>
          </div>
          <div class="content-list" style="padding-top: 0;">
            <elf-table :column-rules="tableRules" :data="devicetypeContentList" bold-head align="left" class="page-table"
              :loading="tableLoading">
              <template slot="operation" slot-scope="scope">
                <MenuAction :menu="menuList(3)" @edit="editContent(scope.row)"
                  @delete="deleteContent(scope.row, scope.index)">
                </MenuAction>
              </template>
            </elf-table>
            <Pagination :total="tabelParams.total" :pageNo.sync="tabelParams.pageNo" :pageSize.sync="tabelParams.pageSize"
              @pageChange="getTemplateTypeContentList" />
          </div>
        </div>
      </div>
    </div>
    <!-- 添加分组 -->
    <AddGroupDialog ref="addGroupDialog" @success="getTemplateGroupList"></AddGroupDialog>
    <!-- 编辑分组 -->
    <EditGroupDialog ref="editGroupDialog" @success="getTemplateGroupList"></EditGroupDialog>
    <!-- 添加分项 -->
    <AddSubDialog ref="addSubDialog" @success="getTemplateTypeList"></AddSubDialog>
    <!-- 编辑分项 -->
    <EditSubDialog ref="editSubDialog" @success="getTemplateTypeList"></EditSubDialog>
    <!-- 添加内容 -->
    <AddContentDialog ref="addContentDialog" @success="getTemplateTypeContentList"></AddContentDialog>
    <!-- 编辑内容 -->
    <EditContentDialog ref="editContentDialog" @success="getTemplateTypeContentList"></EditContentDialog>
  </div>
</template>

<script>
import ApiInspection from '@/apis/inspection'
import backToLastPage from '@/components/backToLastPage/index'
import PageTitle from "@/components/pageTitle"
import MenuAction from '@/components/menuAction'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/index'
import AddGroupDialog from "@/views/inspectionOrder/inspectionTemplate/component/addGroupDialog.vue"
import EditGroupDialog from "@/views/inspectionOrder/inspectionTemplate/component/editGroupDialog.vue"
import AddSubDialog from "@/views/inspectionOrder/inspectionTemplate/component/addSubDialog.vue"
import EditSubDialog from "@/views/inspectionOrder/inspectionTemplate/component/editSubDialog.vue"
import AddContentDialog from "@/views/inspectionOrder/inspectionTemplate/component/addContentDialog.vue"
import EditContentDialog from "@/views/inspectionOrder/inspectionTemplate/component/editContentDialog.vue"
import { Menu } from 'element-ui'
export default {
  name: 'InspectionTemplateContent',
  components: {
    backToLastPage,
    PageTitle,
    MenuAction,
    ElfTable,
    Pagination,
    AddGroupDialog,
    EditGroupDialog,
    AddSubDialog,
    EditSubDialog,
    AddContentDialog,
    EditContentDialog
  },
  data() {
    return {
      lastPageUrl: '/inspectionTemplate',
      groupLoading: false,
      hasGroup: '',// ''| 'HAS' | 'NOT'
      groupList: [],//巡检内容分组列表
      groupIndex: null,
      subLoading: false,
      hasSub: '',// ''| 'HAS' | 'NOT'
      subList: [],//巡检内容分项列表
      subIndex: null,
      tableRules: [
        { label: '内容编号', prop: 'contentNo', width: 90 },
        { label: '巡检内容', prop: 'name' },
        { label: '参与标准', prop: 'referenceStandards' },
        { label: '操作', prop: 'operation', slot: true, width: 80 },
      ],
      tableLoading: false,
      tabelParams: {
        pageNo: 1,
        pageSize: 10,
        total: 0
      },
      devicetypeContentList: []//巡检内容列表
    }
  },
  created() {
    this.getTemplateGroupList()
  },
  computed: {
    //模板id
    templateId() {
      return this.$route.query.id
    },
  },
  methods: {
    ///*************** 1. 进场请求 ***************
    //1.1进场请求 - 获取巡检内容分组列表
    async getTemplateGroupList() {
      this.groupLoading = true
      const res = await ApiInspection.getTemplateGroupList({ templateId: this.templateId })
      this.groupList = res.result || []
      this.$nextTick(() => {
        this.hasGroup = this.groupList.length ? 'HAS' : 'NOT'
      })
      this.groupLoading = false
      if (this.groupList.length) {
        if (!this.groupIndex) this.groupIndex = this.groupList[0].id
        this.getTemplateTypeList()
      }
    },
    //1.2进场请求 - 获取巡检内容分项列表
    async getTemplateTypeList() {
      this.subLoading = true
      const res = await ApiInspection.getTemplateTypeList({ groupId: this.groupIndex })
      this.devicetypeContentList = []
      this.subList = res.result || []
      this.$nextTick(() => {
        this.hasSub = this.subList.length ? 'HAS' : 'NOT'
      })
      if (this.subList.length) {
        if (!this.subIndex) this.subIndex = this.subList[0].id
        this.getTemplateTypeContentList()
      }
      this.subLoading = false
    },
    //1.3进场请求 -获取巡检内容列表
    async getTemplateTypeContentList() {
      this.tableLoading = true
      const res = await ApiInspection.getTemplateTypeContentList({
        ...this.tabelParams,
        deviceTypeId: this.subIndex
      })
      this.tabelParams.total = res.total || 0
      this.devicetypeContentList = res.result || []
      this.tableLoading = false
    },

    ///*************** 2. 分组分项切换事件 ***************
    //2.1分组分项切换事件 - 改变分组id
    changeGroup(item) {
      this.groupIndex = item.id
      this.tabelParams.pageNo = 1
      this.subIndex = null
      this.getTemplateTypeList()
    },
    //2.2分组分项切换事件 - 改变分项id
    changeSub(item) {
      this.subIndex = item.id
      this.tabelParams.pageNo = 1
      this.getTemplateTypeContentList()
    },

    ///*************** 3. 分组分项内容按钮操作 ***************
    //3.1分组分项内容按钮操作 - 删除分组
    async deleteGroup(item, index) {
      try {
        await this.$esConfirm({ content: `确定删除当前巡检分组？` })
        await ApiInspection.templateGroupRemove({ deviceGroupId: item.id })
        if (item.id === this.groupIndex) {//删除分组后重新寻找分组光标
          const hasGroupList = this.groupList.length === 1
          const _index = index === 0 ? index + 1 : index - 1
          this.groupIndex = hasGroupList ? '' : this.groupList[_index].id
          this.getTemplateTypeList()
        }
        this.$message.success('删除成功！')
        this.getTemplateGroupList()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //3.2分组分项内容按钮操作 - 打开新增分项弹窗
    addSub() {
      this.$refs.addSubDialog.init({ parentId: this.groupIndex })
    },
    //3.3分组分项内容按钮操作 -打开修改分项弹窗
    editSub(item) {
      this.$refs.editGroupDialog.init({
        ...item,
        parentId: this.groupIndex
      })
    },
    //3.4分组分项内容按钮操作 - 删除分项
    async deleteSub(item, index) {
      try {
        await this.$esConfirm({ content: `确定删除当前巡检分项？` })
        await ApiInspection.templateTypeRemove({ deviceTypeId: item.id })
        if (item.id === this.subIndex) {//删除分项后重新寻找分项光标
          const hasSubList = this.subList.length === 1
          const _index = index === 0 ? index + 1 : index - 1
          this.subIndex = hasSubList ? '' : this.subList[_index].id
          this.getTemplateTypeContentList()
        }
        this.$message.success('删除成功！')
        this.getTemplateTypeList()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //3.5分组分项内容按钮操作 - 打开新增内容弹窗
    addContent() {
      this.$refs.addContentDialog.init({ deviceTypeId: this.subIndex })
    },
    //3.6分组分项内容按钮操作 - 打开编辑内容弹窗
    editContent(item) {
      this.$refs.editContentDialog.init({ ...item, deviceTypeId: this.subIndex })
    },
    //3.7分组分项内容按钮操作 - 删除内容
    async deleteContent(item) {
      try {
        await this.$esConfirm({ content: `确定删除当前巡检内容？` })
        this.tableLoading = true
        await ApiInspection.templateTypeContentRemove({ inspectContentId: item.id })
        this.$message.success('删除成功！')
        this.getTemplateTypeContentList()
      } catch (error) {
        this.tableLoading = false
      }
    },
    //菜单列表
    menuList(type) {
      let str = ''
      if (type === 1) str = '分组'
      if (type === 2) str = '分项'
      if (type === 3) str = '内容'
      return [
        { label: `编辑${str}`, elIcon: 'edit', eventName: 'edit', },
        { label: `删除${str}`, elIcon: 'delete', eventName: 'delete', },
      ]
    }
  },
}
</script>
<style lang='scss' scoped>
.InspectionTemplateContent {
  font-family: PingFangSC-Regular;

  .app-container {
    margin: 20px;
    padding-top: 0;
  }

  .table {
    .table-head {
      width: 100%;
      height: 62px;
      background: #F6F7FA;
      border-radius: 4px 4px 0px 0px;
      border: 1px solid #E6EAEF;
      display: flex;

      .head-item {
        font-family: PingFangSC-Medium;
        width: 20%;
        line-height: 62px;
        font-weight: 600;
        font-size: 14px;
        color: rgba(0, 0, 0, 0.9);
        text-align: center;
        border-right: 1px solid #ECEEF5;

        &:nth-last-child(1) {
          width: 60%;
          border-right: none;
        }
      }
    }

    .table-content {
      height: calc(100vh - 280px);
      border: 1px solid #E6EAEF;
      border-top: none;
      display: flex;

      .content-list {
        padding-top: 10px;
        width: 20%;
        min-height: calc(100vh - 280px);
        overflow-y: auto;
        border-right: 1px solid #ECEEF5;

        &:nth-last-child(1) {
          width: 60%;
          border-right: none;
        }

        .list-item {
          width: 100%;
          // height: 40px;
          padding: 10px 20px;
          // text-align: center;
          // line-height: 40px;
          background: #ffffff;
          color: #000000;
          border-radius: 2px;
          box-sizing: border-box;
          // padding: 0 20px;
          cursor: pointer;

          &:nth-child() {
            margin-top: 16px;
          }

          .list-item-action {
            line-height: 40px;
          }

          .list-item-label {
            word-break: break-all;
          }
        }

        .list-item-active {
          background-color: #F0F7FF;
          color: #317DFF;
          font-family: PingFangSC-Medium;
        }
      }
    }
  }
}

/deep/ .menuAction {
  display: flex;
}
</style>