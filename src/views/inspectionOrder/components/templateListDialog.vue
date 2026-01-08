<!--
 * @Descripttion: 巡检清单
 * @Author: hehua
 * @Date: 2024-06-20 10:24:56
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-29 16:44:09
-->
<template>
  <el-dialog :title="title" :visible.sync="show" width="820px" custom-class="contentSettingDialog"
    :close-on-click-modal="false" :before-close="() => beforeClose()">
    <div class="module-content">
      <elf-table bold-head align="left" :column-rules="tableRules" :data="templateObj.deviceGroupList || []"
        :span-method="handleSpanMethod">
        <template slot="qualified" slot-scope="{row}">
          <el-radio-group v-model="row.qualified" @change="qualifiedChange">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>
        </template>
      </elf-table>
    </div>
    <span v-if="type === 'audit'" slot="footer" class="dialog-footer">
      <el-button size="small" @click="beforeClose()">取消</el-button>
      <el-button size="small" type="primary" @click="addSubmit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import Utils from '@/utils'
import ElfTable from '@/components/elfTable'
import ModuleLine from '@/views/order/publicComponents/moduleLine.vue'
export default {
  name: 'TemplateListDialog',
  components: { ElfTable, ModuleLine },
  data() {
    return {
      show: false,
      loading: false,
      tableRules: [
        { label: '巡检内容分组', prop: 'groupName', width: 120 },
        { label: '巡检内容分项', prop: 'typeName', width: 120 },
        { label: '巡检内容', prop: 'contentName', width: 120 },
        { label: '参考标准', prop: 'referenceStandards', width: 200 },
      ],
      templateObj: {}
    }
  },
  props: {
    title: {
      type: String,
      default: '巡检清单'
    },
    type: String
  },
  created() {
    this.tableRules = [
      ...this.tableRules,
      { label: '是否合格', prop: 'qualified', slot: this.type === 'audit', width: 140, render: (val) => val ? '是' : '否' },
    ]
  },
  methods: {
    // 查询巡检工单内的模板列表 - 外部调用
    async getOrderTemp(checkList) {
      this.templateObj = this.handleTemplateData(checkList)
      this.show = true
    },
    async handleOrderTemp(checkList) {
      this.templateObj = this.handleTemplateData(checkList)
      this.qualifiedChange()
    },
    // 扁平化
    handleTemplateData(res) {
      if (!res.deviceGroupList) return res
      const resp = { ...res }
      let list = []
      res.deviceGroupList.forEach((groupItem) => {
        const _list = []
        groupItem.deviceTypeList.forEach((typeItem, typeIndex) => {
          typeItem.contentList.forEach((contentItem, contentIndex) => {
            const typeColspan = contentIndex === 0 ? 1 : 0
            const typeRowspan = contentIndex === 0 ? typeItem.contentList.length : 0
            _list.push({
              ...contentItem,
              groupName: groupItem.name,
              typeName: typeItem.name,
              contentName: contentItem.name,
              typeColspan,
              typeRowspan,
            })
          })
        })
        const deviceTypeLength = groupItem.deviceTypeList.reduce((total, item) => total + item.contentSize, 0)
        _list.forEach((item, index) => {
          const groupRowspan = index === 0 ? deviceTypeLength : 0
          item.groupRowspan = groupRowspan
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
      let span
      if (columnIndex === 0) span = { rowspan: row.groupRowspan, colspan: 1 }
      if (columnIndex === 1) span = { rowspan: row.typeRowspan, colspan: row.typeColspan }
      return span
    },
    qualifiedChange() {
      this.$emit('qualifiedChange',this.templateObj)
    },
    addSubmit() {
      this.show = false
    },
    beforeClose() {
      this.show = false
    },
  }
}
</script>
