<template>
  <el-dialog
    title="排查模板"
    :visible.sync="show"
    width="720px"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
  >
    <div v-loading="loading">
      <!-- <div class="module-content">
          <ModuleLine label="模板名称 " :cont="templateObj.templateName || '--'"></ModuleLine>
          <ModuleLine label="模板内容 " :cont="`共${templateObj.contentNum || 0}项`">
          </ModuleLine>
        </div> -->
      <div class="module-content">
        <div class="head fcc">
          <p class="head-title">{{ templateObj.templateName || '' }}</p>
        </div>
        <elf-table
          bold-head
          align="left"
          :column-rules="tableRules"
          :data="templateObj.deviceGroupList || []"
          :span-method="handleSpanMethod"
        />
      </div>
    </div>
  </el-dialog>
</template>

<script>
import Utils from '@/utils'
import ElfTable from '@/components/elfTable'
import ModuleLine from '@/views/order/publicComponents/moduleLine.vue'
import ApiInspection from '@/apis/inspection'

export default {
  props: ['title'],
  name: 'TemplateDialog',
  components: { ElfTable, ModuleLine },
  data() {
    return {
      show: false,
      loading: false,
      tableRules: [
        { label: '排查内容分组', prop: 'groupName', width: 100 },
        { label: '排查内容分项', prop: 'typeName', width: 100 },
        { label: '排查内容', prop: 'contentName', width: 90 },
        { label: '参考标准', prop: 'referenceStandards', width: 200 }
      ],
      templateObj: {}
    }
  },
  methods: {
    // 查询排查工单内的模板列表 - 外部调用
    async getOrderTemp(taskOrderNo) {
      try {
        this.show = true
        this.loading = true
        const res = await ApiInspection.inspectOrderDetailTemplate({ taskOrderNo })
        this.loading = false
        this.templateObj = this.handleTemplateData(res)
      } catch (err) {
        this.$log.error(err)
        this.loading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    // 查询排查任务内的模板列表 - 外部调用
    async getTaskTemp(templateId) {
      try {
        this.show = true
        this.loading = true
        const res = await ApiInspection.getMaintainTemplateDetail({ templateId })
        this.loading = false
        this.templateObj = this.handleTemplateData(res)
      } catch (err) {
        this.$log.error(err)
        this.loading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    // 扁平化
    handleTemplateData(res) {
      if (!res.deviceGroupList) {
        return res
      }
      const resp = { ...res }
      let list = []
      res.deviceGroupList.forEach((groupItem) => {
        const _list = []
        // 防止分项为空
        if (!groupItem.deviceTypeList.length) {
          const { id, name: groupName } = groupItem
          _list.push({ name: '', id, groupName, typeName: '', contentName: '', tCol: 1, tRow: 1, gRow: 1 })
          list = [...list, ..._list]
          return
        }
        groupItem.deviceTypeList.forEach((typeItem) => {
          if (typeItem.contentList.length) {
            typeItem.contentList.forEach((contentItem, contentIndex) => {
              const tCol = contentIndex === 0 ? 1 : 0
              const tRow = contentIndex === 0 ? typeItem.contentList.length : 0
              _list.push({
                ...contentItem,
                groupName: groupItem.name,
                typeName: typeItem.name,
                contentName: contentItem.name,
                tCol,
                tRow
              })
            })
          } else {
            // 防止内容为空
            const { name: groupName } = groupItem
            const { id, name: typeName } = typeItem
            _list.push({ name: '', id, groupName, typeName, contentName: '', tCol: 1, tRow: 1 })
          }
        })
        // 此处防止内容为空列表的情况下，无法合并的情况，将存在contentList为空列表的情况置为gRow-1
        const deviceTypeLength = groupItem.deviceTypeList.reduce((total, item) => {
          let num = 0
          if (item.contentList && item.contentList.length) {
            num = item.contentList.length
          }
          if (item.contentList && !item.contentList.length) {
            num = 1
          }
          return total + num
        }, 0)
        _list.forEach((item, index) => {
          const gRow = index === 0 ? deviceTypeLength : 0
          item.gRow = gRow
        })
        list = [...list, ..._list]
      })
      resp.deviceGroupList = list
      return resp
    },
    getFullAddress(address) {
      return Utils.getFullAddress(address)
    },
    handleSpanMethod({ row, columnIndex }) {
      let span = {}
      if (columnIndex === 0) {
        span = { rowspan: row.gRow, colspan: 1 }
      }
      if (columnIndex === 1) {
        span = { rowspan: row.tRow, colspan: row.tCol }
      }
      return span
    }
  }
}
</script>
<style lang="scss" scoped>
.head {
  width: 100%;
  height: 48px;
  line-height: 48px;
  font-family: PingFangSC-Medium;
  font-weight: 600;
  background-color: #f6f7fa;
  position: relative;
  color: #000;
  font-size: 16px;
  border-bottom: 1px solid #d6d6d6 !important;

  .head-down {
    width: 80px;
    cursor: pointer;
    height: 48px;
    font-size: 14px;
    line-height: 48px;
    text-align: center;
    position: absolute;
    font-family: PingFangSC-Regular, PingFang SC;
    top: 0;
    right: 0;
    color: #317dff;
  }
}
</style>
